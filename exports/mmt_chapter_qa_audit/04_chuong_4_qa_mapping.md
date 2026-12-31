# CHƯƠNG 4: Chủ đề 3: Tầng Mạng, Định địa chỉ IP & Định tuyến

- **Thời điểm xuất:** `2026-12-31 11:49:22`
- **Môn học:** Mạng Máy tính · **`chapter_id`:** `mmt_ch3`
- **Ánh xạ giáo trình `MMT.pdf`:** Chương 5 sách `MMT.pdf` (Tầng Mạng, gồm mục 5.7 IPsec)
- **Độ phủ block lý thuyết:** **104/107** block có câu hỏi · **3 block GAP (0 câu hỏi)**
- **Quy mô câu hỏi của chương:** **401 câu** (**173** `[ĐẠI DIỆN]` + **228** `[MỞ RỘNG]`) · Đã gắn neo: **401** · **Chưa gắn neo: 0**

> **Quy ước đọc tệp:** Mỗi câu hỏi xuất hiện đầy đủ 1 lần (ở block đầu tiên nó gắn tới) kèm phương án, đáp án đúng (`✅`), giải thích và metadata. Nếu câu hỏi gắn vào thêm block khác trong cùng chương, tệp ghi 1 dòng tham chiếu chéo `↪ Xem đầy đủ tại [anchor]` để tránh lặp nhưng vẫn bảo toàn 100% ánh xạ.

## Tổng quan độ phủ câu hỏi theo Chuyên đề

| Mã | Chuyên đề | Block có câu / Tổng | Mã neo GAP (0 câu) | Câu ĐD | Câu MR | Chưa gắn neo |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| 4.1 | Tổng quan tầng mạng & chuyển tiếp | 19/19 | — | 20 | 26 | 0 |
| 4.2 | Địa chỉ IPv4 & phân lớp | 16/17 | `p11` | 22 | 23 | 0 |
| 4.3 | CIDR, chia mạng con & VLSM | 9/10 | `t3` | 46 | 77 | 0 |
| 4.4 | Header IPv4 & phân mảnh | 12/12 | — | 29 | 37 | 0 |
| 4.5 | IPv6 & chuyển đổi IPv4/IPv6 | 10/10 | — | 19 | 24 | 0 |
| 4.6 | Định tuyến & chuyển tiếp | 24/25 | `p4` | 24 | 26 | 0 |
| 4.7 | Bảo mật tầng mạng (IPsec) | 14/14 | — | 13 | 15 | 0 |

---

## 4.1. Tổng quan tầng mạng & chuyển tiếp

- **`topic_id`:** `mmt_ch3_t01` · **`topic` (tên chuẩn DB):** `Tổng quan tầng mạng & chuyển tiếp` · **Blocks:** 19

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t01__f1` (3 đại diện + 2 mở rộng)

**Vòng lặp xử lý tại Router IPv4:** Kiểm tra Header Checksum → Giảm `TTL` đi 1 (nếu $=0$ hủy + gửi ICMP Time Exceeded) → Tra bảng định tuyến theo **LPM** → Tính lại Header Checksum → Đóng khung Layer 2 mới với MAC Next-hop.

**Mốc nhớ nhanh:** ICMP Echo Request/Reply có Type lần lượt là $8/0$; trường `Protocol` của IPv4: ICMP $=1$, TCP $=6$, UDP $=17$.

- `[ĐẠI DIỆN]` (id:`19d6faa0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p7`])
  **Câu hỏi:** Khi gói tin bị kẹt trong vòng lặp định tuyến khiến trường `TTL` giảm về `0` tại Router, Router sẽ hủy gói tin và gửi về nguồn bản tin ICMP loại nào?
  - A. Destination Unreachable (Type 3), báo không có tuyến tới mạng đích.
  - B. Redirect (Type 5), báo nên dùng một gateway khác tốt hơn.
  - C. Time Exceeded (Type 11), báo TTL đã hết tại router trên đường đi. ✅
  - D. Echo Request (Type 8), dùng để kiểm tra máy đích còn hoạt động.
  - *Giải thích:* Đáp án đúng: Mỗi router giảm TTL đi 1; khi TTL về 0 gói bị hủy để phá vòng lặp và nguồn nhận ICMP Time Exceeded Type 11.
  - `[MỞ RỘNG của 19d6faa0]` (id:`ca89b00c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p7`])
    **Câu hỏi:** Một router nhận gói tin IPv4 nhưng bảng chuyển tiếp không có tuyến khớp với địa chỉ đích và cũng không có tuyến mặc định. Router hủy gói tin và gửi về nguồn bản tin ICMP nào?
    - A. Time Exceeded (Type 11), báo thời gian sống của gói tin đã hết.
    - B. Destination Unreachable (Type 3), báo mạng đích không thể tới được. ✅
    - C. Echo Reply (Type 0), báo máy đích vẫn đang hoạt động bình thường.
    - D. Redirect (Type 5), báo máy nguồn nên dùng gateway khác tốt hơn.
    - *Giải thích:* Đáp án đúng: Đúng, Type 3 báo đích không tới được do thiếu tuyến.
- `[ĐẠI DIỆN]` (id:`7de9d796` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
  **Câu hỏi:** Lệnh chẩn đoán kết nối mạng 'ping' sử dụng cặp bản tin nào của giao thức ICMP?
  - A. Echo Request và Echo Reply. ✅
  - B. Time Exceeded và Source Quench.
  - C. Discover và Offer.
  - D. SYN và ACK.
  - *Giải thích:* Đáp án đúng: Đúng: máy nguồn gửi ICMP Echo Request tới đích và máy đích đáp lại bằng ICMP Echo Reply, từ đó đo được khả năng tới đích và thời gian khứ hồi.
  - `[MỞ RỘNG của 7de9d796]` (id:`d539911c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p6`])
    **Câu hỏi:** Trong quá trình chuyển tiếp, một router giảm trường TTL của gói IP xuống 0 nên phải hủy gói tin đó. Router sẽ gửi bản tin ICMP nào về máy nguồn để báo lỗi?
    - A. ICMP Echo Reply để xác nhận đích đã nhận gói tin
    - B. ICMP Redirect để yêu cầu nguồn đổi sang tuyến tốt hơn
    - C. ICMP Time Exceeded để báo TTL đã hết hạn tại router ✅
    - D. ICMP Source Quench để yêu cầu nguồn giảm tốc độ gửi
    - *Giải thích:* Đáp án đúng: Đúng: TTL hết hạn khiến router hủy gói và gửi Time Exceeded về nguồn.
- `[ĐẠI DIỆN]` (id:`ab2ddf10` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một router nhận được gói IPv4 chứa dữ liệu hội nghị trực tuyến gửi tới máy ở mạng khác và gói không cần phân mảnh. Hành vi đúng của router là gì?
  - A. Giải đóng gói payload, đọc dữ liệu hội nghị rồi đóng gói lại trước khi gửi tiếp
  - B. Giữ nguyên payload, tra bảng chuyển tiếp và gửi gói qua giao diện ra phù hợp ✅
  - C. Thay địa chỉ IP đích bằng địa chỉ của router kế tiếp rồi mới chuyển gói đi
  - D. Kết thúc phiên giao vận tại router rồi tạo một phiên mới tới máy đích cuối
  - *Giải thích:* Đáp án đúng: Đúng vì router tra bảng chuyển tiếp và chuyển gói qua giao diện ra, giữ nguyên payload.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t01__p1` (1 đại diện + 3 mở rộng)

Giao thức IPv4 hoạt động theo mô hình Datagram: không kết nối (connectionless) và nỗ lực tối đa (best-effort), không bảo đảm thứ tự hay chống mất gói.

- `[ĐẠI DIỆN]` (id:`592a18d2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Giao thức IP ở tầng mạng cung cấp mô hình dịch vụ truyền tin nào?
  - A. Không kết nối, nỗ lực tối đa, không đảm bảo thứ tự hay chống mất gói. ✅
  - B. Hướng kết nối, đảm bảo tin cậy, không mất gói và luôn đúng thứ tự.
  - C. Không kết nối, kiểm soát luồng và kiểm soát tắc nghẽn giống hệt TCP.
  - D. Hướng kết nối, dành riêng một kênh vật lý cho mỗi phiên truyền tin.
  - *Giải thích:* Đáp án đúng: Đúng: IP là connectionless và best-effort, mỗi datagram được chuyển độc lập, có thể mất, trùng hoặc đến sai thứ tự; độ tin cậy do tầng trên như TCP đảm nhận.
  - `[MỞ RỘNG của 592a18d2]` (id:`620d977f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một máy gửi liên tiếp hai gói IPv4 tới cùng một đích. Gói thứ hai đến trước, còn gói thứ nhất bị loại bỏ do tắc nghẽn và tầng mạng không tự gửi lại. Hiện tượng này phản ánh đặc tính nào của IPv4?
    - A. IPv4 thiết lập mạch ảo trước khi truyền, nên mọi gói phải đi cùng một tuyến và đến đúng thứ tự.
    - B. IPv4 bảo đảm truyền tin cậy bằng ACK, đồng thời tự phát lại các gói bị mất tại router trung gian.
    - C. IPv4 chuyển tiếp từng datagram độc lập theo kiểu best-effort, không bảo đảm thứ tự hay giao nhận. ✅
    - D. IPv4 chỉ chuyển tiếp gói sau khi đích xác nhận đã dành sẵn băng thông trên toàn bộ tuyến đường.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là bản chất datagram không kết nối và best-effort của IPv4.
  - `[MỞ RỘNG của 592a18d2]` (id:`a9d662f8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong kiến trúc Internet (TCP/IP), giao thức chính ở Tầng Mạng (IPv4) truyền gói tin theo cơ chế nào?
    - A. Chuyển mạch gói datagram, có bắt tay trước và bảo đảm giao đúng thứ tự.
    - B. Chuyển mạch mạch ảo, cố định tuyến cho mọi gói trong một phiên truyền.
    - C. Chuyển mạch gói datagram, không kết nối nhưng tự phát lại gói bị mất.
    - D. Chuyển mạch gói datagram, không thiết lập kết nối và chuyển tiếp best-effort. ✅
    - *Giải thích:* Đáp án đúng: Đúng: IPv4 là giao thức datagram không kết nối, chuyển tiếp theo nỗ lực tối đa (best-effort) mà không bảo đảm giao gói, thứ tự hay chống trùng lặp.
  - `[MỞ RỘNG của 592a18d2]` (id:`d7954e58` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ứng dụng gửi hai datagram IP liên tiếp tới cùng một đích; datagram thứ hai đến trước, còn datagram thứ nhất bị mất trên đường truyền. Hiện tượng này phù hợp với đặc điểm nào của IP?
    - A. IP thiết lập một mạch ảo trước khi truyền nên các router phải sắp xếp lại mọi gói tin theo đúng thứ tự.
    - B. IP yêu cầu mỗi router lưu bản sao của gói tin và tự phát lại khi phát hiện gói tin bị mất trên đường truyền.
    - C. IP chuyển tiếp độc lập từng gói theo nguyên tắc nỗ lực tối đa, không cam kết thứ tự hay khả năng giao nhận. ✅
    - D. IP dùng số thứ tự và xác nhận tích lũy để bảo đảm mọi gói tin đều đến đích đầy đủ và đúng trình tự gửi.
    - *Giải thích:* Đáp án đúng: Đúng, vì IP không bảo đảm giao nhận, thứ tự, độ trễ hay tính duy nhất của datagram.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t01__t1` (1 đại diện + 3 mở rộng)

Nhầm lẫn giữa Định tuyến (Routing — toàn cục, xây bảng) và Chuyển tiếp (Forwarding — cục bộ, tra bảng đẩy gói).

- `[ĐẠI DIỆN]` (id:`1b46ce15` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
  **Câu hỏi:** Sự khác biệt cốt lõi giữa chức năng **Định tuyến (Routing)** và **Chuyển tiếp (Forwarding)** tại Tầng Mạng là gì?
  - A. Định tuyến chọn đường và xây dựng bảng; chuyển tiếp đẩy từng gói ra cổng theo bảng đó. ✅
  - B. Định tuyến đẩy từng gói ra cổng theo bảng; chuyển tiếp chọn đường và xây dựng bảng đó.
  - C. Định tuyến tra địa chỉ MAC trong LAN; chuyển tiếp tính đường ngắn nhất giữa các mạng.
  - D. Định tuyến xử lý từng gói tại cổng vào; chuyển tiếp quảng bá tuyến cho router lân cận.
  - *Giải thích:* Đáp án đúng: Routing thuộc mặt phẳng điều khiển, tính tuyến trên toàn mạng để xây bảng định tuyến; Forwarding thuộc mặt phẳng dữ liệu, tra bảng và đẩy từng gói ra cổng tương ứng.
  - `[MỞ RỘNG của 1b46ce15]` (id:`35d57fcc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một router nhận gói IP ở cổng 1, tra bảng chuyển tiếp đã có sẵn rồi đẩy gói ra cổng 4 gần như ngay lập tức. Trong khi đó, định kỳ router trao đổi thông tin với các router lân cận để cập nhật bảng này. Hai hoạt động trên lần lượt thuộc chức năng nào của tầng mạng?
    - A. Hoạt động đầu là định tuyến, hoạt động sau là chuyển tiếp vì cả hai đều chỉ xử lý gói tại một router.
    - B. Hoạt động đầu là đóng khung liên kết, hoạt động sau là chuyển tiếp vì bảng chỉ phục vụ khung Ethernet.
    - C. Hoạt động đầu là chuyển tiếp, hoạt động sau là định tuyến vì một bên dùng bảng, một bên xây dựng bảng. ✅
    - D. Hoạt động đầu là kiểm soát luồng, hoạt động sau là định tuyến vì router phải gửi ACK cho mỗi gói tin.
    - *Giải thích:* Đáp án đúng: Đúng vì chuyển tiếp sử dụng bảng có sẵn, còn định tuyến tạo và cập nhật bảng.
  - `[MỞ RỘNG của 1b46ce15]` (id:`5e2642f2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một router chạy OSPF để tính đường tới mạng đích và cập nhật bảng chuyển tiếp; khi một gói tin tới, router tra bảng này rồi đẩy gói ra cổng Serial0/1. Cách phân loại nào sau đây là đúng?
    - A. Tính toán OSPF là chuyển tiếp từng gói; tra bảng và đẩy gói ra cổng là định tuyến chọn đường.
    - B. Cả tính toán OSPF lẫn tra bảng đều là chuyển tiếp vì chúng cùng diễn ra bên trong một router.
    - C. Tính toán OSPF là định tuyến xây dựng bảng; tra bảng và đẩy từng gói ra cổng là chuyển tiếp. ✅
    - D. Cả tính toán OSPF lẫn tra bảng đều là định tuyến vì chúng cùng phục vụ việc chọn đường đi.
    - *Giải thích:* Đáp án đúng: Đúng: OSPF xây dựng bảng, còn tra bảng để gửi gói là chuyển tiếp.
  - `[MỞ RỘNG của 1b46ce15]` (id:`d13853b0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Hai chức năng cốt lõi của Tầng Mạng (Network Layer) là Chuyển tiếp (Forwarding) và Định tuyến (Routing). Phát biểu nào phân biệt đúng hai chức năng này?
    - A. Forwarding chuyển gói từ cổng vào sang cổng ra; Routing tính đường toàn mạng để lập bảng. ✅
    - B. Routing chuyển gói từ cổng vào sang cổng ra; Forwarding tính đường toàn mạng để lập bảng.
    - C. Forwarding tính đường toàn mạng để lập bảng; Routing gửi ACK xác nhận cho từng gói tin.
    - D. Routing và Forwarding đều chỉ đóng khung Ethernet giữa hai thiết bị kề nhau.
    - *Giải thích:* Đáp án đúng: Đúng. Forwarding là thao tác cục bộ tại một router để đẩy gói ra đúng cổng; Routing là quá trình toàn cục để tính tuyến và tạo bảng định tuyến.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t01__p2` (3 đại diện + 4 mở rộng)

Phân biệt 2 chức năng cốt lõi: Định tuyến (Routing — mặt phẳng điều khiển, dùng thuật toán tính toán tuyến tốt nhất toàn mạng để xây bảng định tuyến) và Chuyển tiếp (Forwarding — mặt phẳng dữ liệu, thao tác cục bộ tại router đọc IP đích và đẩy gói ra đúng cổng ra).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:1b46ce15` — Sự khác biệt cốt lõi giữa chức năng **Định tuyến (Routing)** và **Chuyển tiếp (Forwarding)** tại Tầng Mạng là gì?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 1b46ce15]` `id:35d57fcc` — Một router nhận gói IP ở cổng 1, tra bảng chuyển tiếp đã có sẵn rồi đẩy gói ra cổng 4 gần như ngay lập tức. Trong khi đ…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 1b46ce15]` `id:5e2642f2` — Một router chạy OSPF để tính đường tới mạng đích và cập nhật bảng chuyển tiếp; khi một gói tin tới, router tra bảng này…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 1b46ce15]` `id:d13853b0` — Hai chức năng cốt lõi của Tầng Mạng (Network Layer) là Chuyển tiếp (Forwarding) và Định tuyến (Routing). Phát biểu nào…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ab2ddf10` — Một router nhận được gói IPv4 chứa dữ liệu hội nghị trực tuyến gửi tới máy ở mạng khác và gói không cần phân mảnh. Hành…
- `[ĐẠI DIỆN]` (id:`c74e9060` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong cấu trúc một router tốc độ cao, việc tra cứu bảng định tuyến và đẩy gói tin từ cổng vào sang cổng ra thuộc mặt phẳng nào?
  - A. Mặt phẳng dữ liệu (Data Plane). ✅
  - B. Mặt phẳng điều khiển (Control Plane).
  - C. Tầng Trình diễn (Presentation Layer).
  - D. Tầng Phiên (Session Layer).
  - *Giải thích:* Đáp án đúng: Đúng. Đây là chuyển tiếp (Forwarding): thao tác cục bộ trên từng gói tin, thuộc mặt phẳng dữ liệu và thường được tối ưu bằng phần cứng.
  - `[MỞ RỘNG của c74e9060]` (id:`85aaca82` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một router chạy OSPF để học topology, tính đường đi ngắn nhất rồi ghi kết quả vào bảng chuyển tiếp. Hoạt động này thuộc mặt phẳng nào của router?
    - A. Mặt phẳng dữ liệu, nơi chuyển gói theo bảng đã có.
    - B. Mặt phẳng quản lý, nơi giám sát và cấu hình thiết bị.
    - C. Mặt phẳng điều khiển, nơi tính và cập nhật tuyến. ✅
    - D. Mặt phẳng vật lý, nơi truyền tín hiệu trên đường dây.
    - *Giải thích:* Đáp án đúng: Đúng, OSPF tính tuyến và cập nhật bảng chuyển tiếp.

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t01__t2` (1 đại diện + 3 mở rộng)

Quên rằng khi Router giảm `TTL` đi 1 thì cũng bắt buộc phải tính lại `Header Checksum` của gói IPv4.

- `[ĐẠI DIỆN]` (id:`350b3282` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
  **Câu hỏi:** Khi một Router chuyển tiếp gói tin IPv4 bình thường (không phân mảnh, không NAT), sau khi giảm trường `TTL` đi 1, Router bắt buộc phải thực hiện thao tác nào tiếp theo trên Header IPv4 trước khi gửi ra cổng?
  - A. Tính lại trường `Header Checksum` 16-bit của gói IPv4. ✅
  - B. Giữ nguyên `Header Checksum` vì phần dữ liệu payload không thay đổi.
  - C. Tăng trường `Identification` thêm 1 để đánh dấu gói đã qua một chặng.
  - D. Cập nhật lại trường `Protocol` sang giá trị `1` (ICMP) để báo chặng kế tiếp.
  - *Giải thích:* Đáp án đúng: Header Checksum của IPv4 bảo vệ toàn bộ phần tiêu đề IPv4. Vì TTL bị giảm 1 tại mỗi Router nên Router bắt buộc phải tính lại Header Checksum. | Header Checksum của IPv4 bảo vệ toàn bộ phần tiêu đề IPv4. Vì TTL bị giảm 1 tại mỗi Router nên Router bắt buộc phải tính lại Header Checksum.
  - `[MỞ RỘNG của 350b3282]` (id:`54b31316` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t2`])
    **Câu hỏi:** Một router giảm $TTL$ từ $64$ xuống $63$ nhưng quên cập nhật lại `Header Checksum`, trong khi payload hoàn toàn nguyên vẹn. Khi nút tiếp theo kiểm tra header IPv4, kết quả nào đúng?
    - A. Checksum vẫn hợp lệ vì trường này chỉ được tính trên payload của gói tin.
    - B. Nút tiếp theo tự khôi phục $TTL$ về $64$ rồi tiếp tục chuyển tiếp gói tin.
    - C. Checksum không còn khớp nên gói tin bị loại bỏ dù payload không bị lỗi. ✅
    - D. Trường `Identification` tự tăng lên để bù lại thay đổi của trường $TTL$.
    - *Giải thích:* Đáp án đúng: Đúng: $TTL$ đã đổi nhưng checksum cũ không còn khớp với header mới.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 19d6faa0]` (id:`79ba9c79` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t2`])
    **Câu hỏi:** Trong phiên chạy lệnh `traceroute` tới một máy chủ đích ở xa, khi trường TTL của gói thăm dò vừa được một router trung gian giảm từ $1$ xuống $0$, router đó sẽ làm gì?
    - A. Tiếp tục chuyển gói sang router kế tiếp nhưng gắn cờ báo lỗi quá hạn.
    - B. Hủy gói thăm dò và gửi bản tin ICMP Time Exceeded (Type 11) về máy nguồn. ✅
    - C. Gửi bản tin ARP Request để hỏi địa chỉ MAC của máy nguồn trước khi hủy.
    - D. Trả lại bản tin ICMP Destination Unreachable kèm bảng định tuyến OSPF.
    - *Giải thích:* Đáp án đúng: Đúng: Nhờ bản tin ICMP Time Exceeded, `traceroute` biết được địa chỉ IP của từng router trung gian.
  - `[MỞ RỘNG của 19d6faa0]` (id:`863fb791` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`, `t2`])
    **Câu hỏi:** Công cụ `traceroute` (hoặc `tracert` trên Windows) xác định được danh sách các Router trung gian trên đường tới đích bằng cách khai thác cơ chế nào?
    - A. Gửi gói thăm dò với TTL giảm dần; router làm TTL về 0 trả ICMP Echo Reply.
    - B. Gửi gói thăm dò với TTL tăng dần; router làm TTL về 0 trả ICMP Time Exceeded. ✅
    - C. Gửi ARP Request broadcast qua từng router; mỗi router trả MAC của chặng kế tiếp.
    - D. Đọc bảng MAC của switch dọc đường; mỗi switch trả địa chỉ IP của router kế tiếp.
    - *Giải thích:* Đáp án đúng: Đúng: Mỗi gói thăm dò có TTL lớn hơn gói trước một đơn vị, khiến từng router trên đường lần lượt làm TTL về 0 và trả ICMP Time Exceeded để lộ địa chỉ của mình.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t01__p3` (1 đại diện + 1 mở rộng)

Phân phối trực tiếp (Direct Delivery) xảy ra khi nguồn và đích cùng mạng con (không qua router trung gian); Phân phối gián tiếp (Indirect Delivery) phải chuyển qua một hoặc nhiều router (Next-hop).

- `[ĐẠI DIỆN]` (id:`84fa14b8` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Sự khác nhau giữa Phân phối trực tiếp (Direct Delivery) và Phân phối gián tiếp (Indirect Delivery) tại Tầng Mạng là gì?
  - A. Trực tiếp: đích khác mạng với nút gửi; gián tiếp: đích cùng mạng với router cuối cùng.
  - B. Trực tiếp: đích cùng mạng với nút gửi/router cuối; gián tiếp: gói qua ít nhất một router. ✅
  - C. Trực tiếp: gói qua ít nhất một router; gián tiếp: đích cùng mạng vật lý với nút gửi.
  - D. Trực tiếp: chỉ dùng địa chỉ IP đích; gián tiếp: chỉ dùng địa chỉ MAC của máy đích cuối.
  - *Giải thích:* Đáp án đúng: Đúng: Cùng mạng con thì nút gửi hoặc router cuối giao trực tiếp cho đích, còn khác mạng thì gói phải qua ít nhất một router trung gian.
  - `[MỞ RỘNG của 84fa14b8]` (id:`8439f610` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một gói IP đã đi qua hai router trung gian, sau đó router cuối nhận thấy địa chỉ đích thuộc mạng LAN nối trực tiếp với nó và chuyển gói tới máy đích. Chặng cuối này được phân loại thế nào?
    - A. Phân phối trực tiếp, vì máy đích cùng mạng với router cuối thực hiện việc giao gói ✅
    - B. Phân phối gián tiếp, vì toàn bộ hành trình của gói đã đi qua các router trung gian
    - C. Phân phối trực tiếp, vì gói IP không còn cần sử dụng địa chỉ MAC ở chặng cuối
    - D. Phân phối gián tiếp, vì máy đích khác mạng với máy nguồn ban đầu gửi gói tin đi
    - *Giải thích:* Đáp án đúng: Đúng: đích cùng mạng với router cuối nên chặng giao cuối là trực tiếp.

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t01__t3` (1 đại diện + 1 mở rộng)

Gói vượt MTU không phải lúc nào cũng bị hủy: với IPv4 và $DF=0$ thì phân mảnh; chỉ khi $DF=1$ router mới hủy gói và gửi ICMP Fragmentation Needed.

- `[ĐẠI DIỆN]` (id:`53e0b98e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
  **Câu hỏi:** Trong quá trình chuyển tiếp (`Forwarding`) gói tin IPv4 tại một **Router**, nguyên nhân nào sau đây **KHÔNG** phải là lý do khiến Router loại bỏ gói tin?
  - A. Hàng đợi cổng ra bị tràn do tắc nghẽn, vì router không còn chỗ đệm gói tin.
  - B. Header checksum phát hiện lỗi bit trong header, vì header IP không còn đáng tin.
  - C. Gói lớn hơn MTU của liên kết ra trong khi `DF = 0`, vì router được phân mảnh. ✅
  - D. Không tìm thấy tuyến phù hợp trong bảng chuyển tiếp, vì không biết cổng ra nào.
  - *Giải thích:* Đáp án đúng: Đúng: khi gói vượt MTU của liên kết ra mà $DF=0$, router được phép phân mảnh gói thành các mảnh nhỏ hơn thay vì hủy bỏ.
  - `[MỞ RỘNG của 53e0b98e]` (id:`7f9e599d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một router trung gian nhận được gói IPv4 để chuyển tiếp. Tình huống nào sau đây, tự nó, KHÔNG khiến router loại bỏ gói tin?
    - A. TTL của gói giảm xuống 0 sau khi router xử lý, nên gói không được chuyển tiếp nữa.
    - B. Địa chỉ đích thuộc mạng kết nối trực tiếp với một cổng đang hoạt động của router. ✅
    - C. Bảng chuyển tiếp không có tuyến nào khớp địa chỉ đích và cũng không có tuyến mặc định.
    - D. Hàng đợi tại cổng ra đã đầy do tắc nghẽn, nên router không còn chỗ lưu gói tin.
    - *Giải thích:* Đáp án đúng: Đây không phải lý do loại bỏ: router có thể chuyển gói trực tiếp ra cổng nối với mạng đích.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t01__p4` (3 đại diện + 7 mở rộng)

Kỹ thuật Next-hop method chỉ lưu địa chỉ chặng kế tiếp thay vì toàn bộ danh sách các router trên đường đi (Route method), giúp bảng định tuyến cực gọn. Khi không khớp tuyến nào (kể cả Default Route `0.0.0.0/0`), router hủy gói và gửi ICMP Destination Unreachable về nguồn.

- `[ĐẠI DIỆN]` (id:`16b4f55d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Khi nhận một gói tin IP tại cổng vào và không tìm thấy tuyến đường nào phù hợp (kể cả Default Route) trong bảng định tuyến để chuyển tiếp đi, Router xử lý thế nào?
  - A. Đổi IP đích thành broadcast rồi phát lại ra giao diện mạng đang hoạt động.
  - B. Phát bản sao ra mọi cổng còn lại như switch khi chưa học địa chỉ MAC đích.
  - C. Hủy gói và gửi ICMP Destination Unreachable về nút nguồn của gói tin. ✅
  - D. Dùng ARP broadcast trên Internet để tìm MAC của máy đích ở mạng xa.
  - *Giải thích:* Đáp án đúng: Không có tuyến khớp và cũng không có Default Route $0.0.0.0/0$ thì router không biết cổng ra, nên hủy gói và báo ICMP Destination Unreachable về nguồn.
  - `[MỞ RỘNG của 16b4f55d]` (id:`7d482d28` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một máy trạm gửi gói IP tới địa chỉ 198.51.100.25. Tại router biên, liên kết tới nhà cung cấp vừa đứt nên tuyến mặc định bị rút khỏi bảng định tuyến và không còn mục nào khớp với địa chỉ đích. Router biên xử lý gói tin này như thế nào?
    - A. Giữ gói trong hàng đợi vô thời hạn cho đến khi một tuyến mới xuất hiện trong bảng định tuyến.
    - B. Gửi gói ngược lại giao diện đã nhận để máy trạm tự chọn một đường đi khác tới đích.
    - C. Hủy gói tin và gửi thông báo ICMP Destination Unreachable về địa chỉ IP của máy nguồn. ✅
    - D. Chuyển gói tới router láng giềng bất kỳ còn hoạt động để router đó tiếp tục tìm đường đi.
    - *Giải thích:* Đáp án đúng: Đúng: không có tuyến khớp đồng nghĩa không xác định được next-hop, nên gói bị hủy và nguồn nhận ICMP Destination Unreachable.
- `[ĐẠI DIỆN]` (id:`4ca3f515` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `p7`])
  **Câu hỏi:** Giao thức **ICMP** (Internet Control Message Protocol) luôn gửi các bản tin thông báo lỗi (ví dụ `Destination Unreachable`, `Time Exceeded`) về địa chỉ nào?
  - A. Gửi về địa chỉ nguồn ban đầu của gói gây lỗi để nguồn biết sự cố trên đường đi. ✅
  - B. Gửi về địa chỉ đích ban đầu của gói gây lỗi để đích biết sự cố trên đường đi.
  - C. Gửi broadcast tới mọi router trên đường đi để chúng cùng biết sự cố đã xảy ra.
  - D. Gửi về máy chủ DNS quản lý tên miền đích để nó thông báo lại cho máy nguồn.
  - *Giải thích:* Đáp án đúng: Đúng vì ICMP error luôn quay về địa chỉ nguồn của datagram gây lỗi, là nơi cần biết sự cố để xử lý hoặc thông báo cho ứng dụng.
  - `[MỞ RỘNG của 4ca3f515]` (id:`1c891b28` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `p7`])
    **Câu hỏi:** Trong chương trình traceroute, máy nguồn gửi các gói tin với TTL tăng dần. Khi một router trung gian giảm TTL xuống 0, hủy gói tin và gửi ICMP Time Exceeded về máy nguồn, thông báo này chủ yếu giúp máy nguồn xác định điều gì?
    - A. Địa chỉ MAC của máy đích cuối cùng, để máy nguồn đóng gói khung dữ liệu cho chặng truyền tiếp theo.
    - B. Địa chỉ IP của router tại chặng tương ứng, qua đó xác định từng chặng trên đường đi tới đích. ✅
    - C. Danh sách các cổng TCP đang mở trên máy đích, để máy nguồn chọn cổng dịch vụ phù hợp nhất.
    - D. Tuyến dự phòng mà router sẽ tự động sử dụng, để máy nguồn chuyển toàn bộ lưu lượng sang tuyến đó.
    - *Giải thích:* Đáp án đúng: Đúng: địa chỉ IP của router gửi ICMP Time Exceeded giúp traceroute nhận diện chặng tương ứng trên đường đi.
  - `[MỞ RỘNG của 4ca3f515]` (id:`1f134d63` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `p7`])
    **Câu hỏi:** Khi xảy ra sự cố không tìm thấy đường tới đích tại một Router trên mạng, thông báo lỗi **`ICMP Destination Unreachable`** sẽ được Router đó gửi ngược lại cho thực thể nào?
    - A. Máy đích đang mất kết nối, để đích biết gói tin đã bị hủy trên đường.
    - B. Router chặng kế tiếp theo, để nó tìm một tuyến khác thay cho router này.
    - C. Máy chủ DNS gốc, để nó thông báo lại cho máy nguồn về sự cố tuyến.
    - D. Máy nguồn đã phát gói tin ban đầu, để nguồn biết đích không tới được. ✅
    - *Giải thích:* Đáp án đúng: Đúng vì router gửi ICMP Destination Unreachable về địa chỉ nguồn của gói gây lỗi, giúp máy nguồn biết đích không tới được.
  - `[MỞ RỘNG của 4ca3f515]` (id:`4b5705d0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`, `p7`])
    **Câu hỏi:** Một router R nhận gói IPv4 từ host H gửi tới server S, nhưng TTL giảm về 0 nên R loại bỏ gói và tạo bản tin ICMP Time Exceeded. Trong gói IP chứa bản tin ICMP này, địa chỉ IP đích được đặt là gì?
    - A. Địa chỉ IP của server S, vì đó là đích cuối cùng của gói dữ liệu ban đầu.
    - B. Địa chỉ broadcast của mạng chứa R, để mọi host lân cận đều nhận thông báo.
    - C. Địa chỉ IP của host H, vì H là nguồn của gói đã gây ra thông báo lỗi này. ✅
    - D. Địa chỉ IP của router kế tiếp, vì đó là chặng dự kiến tiếp theo sau router R.
    - *Giải thích:* Đáp án đúng: Đúng: ICMP báo lỗi luôn hướng về nguồn của gói gây ra lỗi.
- `[ĐẠI DIỆN]` (id:`6d64921d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Kỹ thuật chuyển tiếp Next-hop method trong bảng định tuyến giúp tối ưu kích thước bảng như thế nào so với Route method?
  - A. Chỉ lưu router đích cuối cho mỗi tuyến, thay vì lưu router chặng kế đầu tiên.
  - B. Chỉ lưu địa chỉ MAC của máy đích, thay vì lưu tiền tố mạng và mặt nạ tương ứng.
  - C. Chỉ lưu router chặng kế cho mỗi đích, thay vì lưu toàn bộ chuỗi router của tuyến. ✅
  - D. Chỉ lưu một tuyến mặc định duy nhất, thay vì lưu các tiền tố đích cụ thể hơn.
  - *Giải thích:* Đáp án đúng: Đúng: mỗi mục chỉ ghi địa chỉ chặng kế tiếp thay vì toàn bộ danh sách router trên đường đi, nên bảng gọn hơn nhiều mà vẫn chuyển tiếp được.
  - `[MỞ RỘNG của 6d64921d]` (id:`34b4ada6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Router biên của một chi nhánh chỉ có một liên kết ra ngoài tới router của ISP, và mọi mạng đích bên ngoài đều phải đi qua liên kết này. Áp dụng Default method, bảng chuyển tiếp của router biên cần lưu mục nào để tránh liệt kê từng mạng đích bên ngoài?
    - A. Một dòng cho mỗi host đích bên ngoài, kèm địa chỉ MAC của host đích đó.
    - B. Một dòng mặc định 0.0.0.0/0 trỏ tới router ISP làm chặng kế tiếp. ✅
    - C. Toàn bộ chuỗi router trung gian từ chi nhánh tới từng mạng đích bên ngoài.
    - D. Một dòng cho mỗi tiền tố mạng đích bên ngoài, kèm mặt nạ và cổng ra riêng.
    - *Giải thích:* Đáp án đúng: Đúng, 0.0.0.0/0 khớp mọi đích còn lại và trỏ tới chặng kế mặc định.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 19d6faa0]` `id:79ba9c79` — Trong phiên chạy lệnh `traceroute` tới một máy chủ đích ở xa, khi trường TTL của gói thăm dò vừa được một router trung…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 19d6faa0]` `id:863fb791` — Công cụ `traceroute` (hoặc `tracert` trên Windows) xác định được danh sách các Router trung gian trên đường tới đích bằ…

### `[t4]` Bẫy thi thường gặp — `mmt_ch3_t01__t4` (1 đại diện + 1 mở rộng)

Không nhận được Echo Reply chưa chắc máy đích đã tắt, vì ICMP có thể bị lọc bởi tường lửa hoặc chính sách mạng.

- `[ĐẠI DIỆN]` (id:`58810cc2` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
  **Câu hỏi:** Khi dùng lệnh `ping` tới một máy chủ web công cộng đang truy cập bình thường bằng trình duyệt nhưng toàn bộ gói tin đều báo *Request timed out* (không có `Echo Reply`), kết luận nào sau đây là **CHÍNH XÁC NHẤT**?
  - A. Máy chủ chắc chắn đã tắt nguồn hoặc bị đứt cáp mạng vì mọi máy đang hoạt động đều bắt buộc trả lời ping.
  - B. Không thể kết luận máy chủ đã tắt, vì tường lửa hoặc chính sách mạng có thể đang chặn bản tin ICMP Echo. ✅
  - C. Máy chủ không có địa chỉ IPv4 hợp lệ nên chỉ có thể truy cập được bằng giao thức HTTP ở tầng 2.
  - D. Giao thức TCP trên máy chủ bị lỗi nên không thể đóng gói bản tin phản hồi ICMP Echo Reply.
  - *Giải thích:* Đáp án đúng: Nhiều máy chủ và tường lửa lọc bỏ ICMP Echo Request/Reply để hạn chế dò quét mạng. Không nhận phản hồi ping không đồng nghĩa máy chủ đã tắt. | Nhiều máy chủ và tường lửa lọc bỏ ICMP Echo Request/Reply để hạn chế dò quét mạng. Không nhận phản hồi ping không đồng nghĩa máy chủ đã tắt.
  - `[MỞ RỘNG của 58810cc2]` (id:`cf173d0b` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t4`])
    **Câu hỏi:** Một hệ thống giám sát ping tới máy chủ ứng dụng nội bộ và nhận đủ Echo Reply với độ trễ thấp, nhưng người dùng vẫn không kết nối được tới dịch vụ web trên máy chủ đó. Kết luận nào sau đây là CHÍNH XÁC NHẤT?
    - A. Dịch vụ web chắc chắn đang hoạt động bình thường, vì ping thành công đồng nghĩa mọi cổng TCP trên máy chủ đều đang mở.
    - B. Máy chủ chắc chắn đã mất kết nối mạng, vì người dùng không truy cập được dịch vụ web dù hệ thống giám sát vẫn ping được.
    - C. Ping thành công chỉ cho thấy máy chủ tới được ở tầng mạng, còn dịch vụ web hoặc cổng TCP của nó vẫn có thể đang lỗi. ✅
    - D. Kết quả ping chứng minh giao thức HTTP đã hỏng ở tầng mạng, nên cần thay địa chỉ IP của máy chủ để dịch vụ hoạt động lại.
    - *Giải thích:* Đáp án đúng: Đúng: Cần kiểm tra riêng dịch vụ web, cổng TCP và chính sách tường lửa.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t01__p5` (1 đại diện + 1 mở rộng)

**Các trường hợp router hủy gói:** Router có thể hủy gói khi **hàng đợi tràn**, **Header Checksum sai** hoặc **không tìm thấy tuyến** tới mạng đích. Riêng gói IPv4 lớn hơn MTU của liên kết ra nhưng có $DF=0$ thì được **phân mảnh để chuyển tiếp**, không bị hủy chỉ vì vượt MTU.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:53e0b98e` — Trong quá trình chuyển tiếp (`Forwarding`) gói tin IPv4 tại một **Router**, nguyên nhân nào sau đây **KHÔNG** phải là l…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 53e0b98e]` `id:7f9e599d` — Một router trung gian nhận được gói IPv4 để chuyển tiếp. Tình huống nào sau đây, tự nó, KHÔNG khiến router loại bỏ gói…

### `[t5]` Bẫy thi thường gặp — `mmt_ch3_t01__t5` (1 đại diện + 1 mở rộng)

ICMP báo lỗi và hỗ trợ chẩn đoán nhưng không bảo đảm giao gói, không sửa lỗi và không tự truyền lại dữ liệu.

- `[ĐẠI DIỆN]` (id:`e4ce600d` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t5`])
  **Câu hỏi:** Phát biểu nào sau đây **SAI** về vai trò của giao thức **ICMP** đi kèm với IPv4?
  - A. ICMP giúp router và máy đích gửi thông báo lỗi về máy nguồn khi xảy ra sự cố chuyển tiếp gói.
  - B. ICMP hỗ trợ các công cụ chẩn đoán mạng như `ping` (Echo Request/Reply) và `traceroute` (Time Exceeded).
  - C. ICMP tự động sửa lỗi bit và truyền lại các gói IPv4 bị mất, biến IPv4 thành dịch vụ truyền tin cậy. ✅
  - D. Bản tin ICMP được đóng gói trực tiếp bên trong phần payload của gói tin IPv4 với `Protocol = 1`.
  - *Giải thích:* Đáp án đúng: ICMP chỉ báo lỗi và chẩn đoán tình trạng mạng; nó không sửa lỗi, không tự truyền lại dữ liệu và không làm IPv4 trở thành giao thức tin cậy. | ICMP chỉ báo lỗi và chẩn đoán tình trạng mạng; nó không sửa lỗi, không tự truyền lại dữ liệu và không làm IPv4 trở thành giao thức tin cậy.
  - `[MỞ RỘNG của e4ce600d]` (id:`62c6df97` · diff:`easy` · type:`trap` · tier:`tier1` · neo:[`t5`])
    **Câu hỏi:** Trong lúc kiểm tra sự cố mạng, kỹ thuật viên đưa ra các nhận định sau về ICMP đi kèm IPv4. Nhận định nào **SAI**?
    - A. Khi TTL hết hạn tại router, ICMP Time Exceeded được gửi về nguồn để hỗ trợ traceroute xác định từng chặng.
    - B. Khi không chuyển tiếp được gói, router có thể gửi ICMP Destination Unreachable về nguồn để thông báo sự cố.
    - C. Khi gói IPv4 bị mất do tắc nghẽn, ICMP sẽ tự yêu cầu truyền lại và đảm bảo dữ liệu đến đích đầy đủ. ✅
    - D. Bản tin ICMP được đóng gói trong payload của IPv4 và được nhận diện bằng trường $Protocol = 1$.
    - *Giải thích:* Đáp án đúng: Sai: ICMP chỉ thông báo sự cố, không truyền lại hay bảo đảm độ tin cậy cho IPv4.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t01__p6` (2 đại diện + 1 mở rộng)

**Ping:** Lệnh `ping` gửi bản tin **ICMP Echo Request** tới máy đích; nếu máy đích tới được và xử lý ICMP, nó phản hồi bằng **ICMP Echo Reply**. Cơ chế này dùng để kiểm tra khả năng tới đích, đồng thời đo thời gian khứ hồi và tỉ lệ mất gói.

- `[ĐẠI DIỆN]` (id:`11c6f640` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`])
  **Câu hỏi:** Một gói Echo Request của lệnh `ping` mặc định trên Linux mang $56\text{ byte}$ dữ liệu, cộng $8\text{ byte}$ ICMP header và $20\text{ byte}$ IPv4 header không tùy chọn. Tổng độ dài IP datagram là bao nhiêu?
  - A. $56\text{ byte}$
  - B. $84\text{ byte}$ ✅
  - C. $104\text{ byte}$
  - D. $64\text{ byte}$
  - *Giải thích:* Đáp án đúng: Toàn bộ gói ICMP dài $56+8=64\text{ byte}$; đóng gói vào IPv4 cộng thêm $20\text{ byte}$ header nên IP datagram dài $84\text{ byte}$.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7de9d796` — Lệnh chẩn đoán kết nối mạng 'ping' sử dụng cặp bản tin nào của giao thức ICMP?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7de9d796]` `id:d539911c` — Trong quá trình chuyển tiếp, một router giảm trường TTL của gói IP xuống 0 nên phải hủy gói tin đó. Router sẽ gửi bản t…

### `[t6]` Bẫy thi thường gặp — `mmt_ch3_t01__t6` (1 đại diện + 1 mở rộng)

VCI không phải địa chỉ đích toàn cục; nó chỉ có ý nghĩa cục bộ trên từng liên kết và có thể thay đổi sau mỗi nút chuyển mạch.

- `[ĐẠI DIỆN]` (id:`41556cd0` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t6`])
  **Câu hỏi:** Vì sao trong chuyển mạch gói hướng kết nối, bảng chuyển tiếp tại các Router lại sử dụng nhãn **VCI (Virtual Circuit Identifier)** thay vì địa chỉ IP đích toàn cầu cho mỗi gói dữ liệu?
  - A. Mạch ảo chưa cố định tuyến lúc thiết lập; nhãn VCI toàn cầu dài giúp định tuyến lại từng gói.
  - B. Mạch ảo đã cố định tuyến lúc thiết lập; địa chỉ IP đích toàn cầu giúp tra bảng nhanh hơn nhãn.
  - C. Mạch ảo không cần thiết lập kết nối; nhãn VCI cục bộ giúp mỗi gói tự chọn đường ngẫu nhiên.
  - D. Mạch ảo đã cố định tuyến lúc thiết lập; nhãn VCI cục bộ ngắn giúp tra bảng chuyển tiếp nhanh. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì tuyến đã được xác định lúc thiết lập mạch ảo, nên mỗi router chỉ cần tra nhãn VCI ngắn, mang ý nghĩa cục bộ, để chuyển gói ra cổng tương ứng rất nhanh.
  - `[MỞ RỘNG của 41556cd0]` (id:`678d7ae3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t6`])
    **Câu hỏi:** Một mạch ảo đã được thiết lập qua R1–R2–R3. Gói tin tới R2 trên cổng vào 2 mang VCI = 17, trong khi một mạch ảo khác cũng dùng VCI = 17 nhưng tới R2 trên cổng vào 5. R2 xử lý thế nào để không nhầm hai mạch ảo này?
    - A. Tra địa chỉ IP đích của từng gói rồi tính lại đường đi độc lập, vì VCI trùng nhau khiến bảng chuyển tiếp không dùng được.
    - B. Chỉ tra VCI = 17 và gửi cả hai gói ra cùng một cổng, vì VCI có ý nghĩa toàn cầu trên toàn bộ mạch ảo từ nguồn tới đích.
    - C. Tra cặp (cổng vào, VCI) để xác định cổng ra và VCI mới, thay nhãn rồi chuyển tiếp theo tuyến đã thiết lập sẵn. ✅
    - D. Hủy một trong hai gói và yêu cầu thiết lập lại mạch, vì mỗi giá trị VCI chỉ được phép xuất hiện một lần trong router.
    - *Giải thích:* Đáp án đúng: Đúng: khóa tra bảng là cặp (cổng vào, VCI), sau đó router thay nhãn VCI và chuyển tiếp theo mục bảng tương ứng.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch3_t01__p7` (3 đại diện + 5 mở rộng)

**Vai trò của ICMP:** IPv4 là giao thức best-effort, không tự báo lỗi hay bảo đảm giao gói. ICMP là giao thức đồng hành giúp IP **báo cáo lỗi** như không tới được đích hoặc hết TTL, đồng thời hỗ trợ **truy vấn và chẩn đoán** như Echo Request/Reply. ICMP chỉ thông báo tình trạng, không làm IP trở thành giao thức tin cậy và không tự truyền lại gói.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:19d6faa0` — Khi gói tin bị kẹt trong vòng lặp định tuyến khiến trường `TTL` giảm về `0` tại Router, Router sẽ hủy gói tin và gửi về…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 19d6faa0]` `id:ca89b00c` — Một router nhận gói tin IPv4 nhưng bảng chuyển tiếp không có tuyến khớp với địa chỉ đích và cũng không có tuyến mặc địn…
- `[ĐẠI DIỆN]` (id:`316954b5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Giao thức **ICMP (Internet Control Message Protocol)** được thiết kế nhằm mục đích chính là bù đắp cho thiếu sót nào của giao thức IPv4 gốc?
  - A. Thiếu cơ chế phân mảnh gói lớn hơn MTU và lắp ráp lại tại máy đích.
  - B. Thiếu cơ chế gán địa chỉ 32 bit và phân biệt mạng con bằng mặt nạ.
  - C. Thiếu cơ chế đóng gói vào khung Ethernet và phân giải địa chỉ MAC.
  - D. Thiếu cơ chế báo lỗi truyền tải và truy vấn/chẩn đoán trạng thái mạng. ✅
  - *Giải thích:* Đáp án đúng: Đúng vì IPv4 theo mô hình best-effort không tự báo lỗi, nên ICMP bổ sung bản tin báo lỗi như Destination Unreachable, Time Exceeded và truy vấn chẩn đoán như Echo Request/Reply.
  - `[MỞ RỘNG của 316954b5]` (id:`584fcbe2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một router hủy gói IPv4 vì TTL giảm về 0, đồng thời máy nguồn vẫn cần biết nguyên nhân để chẩn đoán đường đi. Cơ chế nào đảm nhiệm việc thông báo này vì IPv4 tự thân chỉ chuyển gói theo kiểu best-effort?
    - A. ARP gửi bản tin quảng bá để phân giải địa chỉ MAC của chặng kế tiếp.
    - B. DHCP cấp lại địa chỉ IP và mặt nạ mạng con cho máy nguồn bị lỗi.
    - C. ICMP gửi thông điệp Time Exceeded về máy nguồn để báo lỗi truyền tải. ✅
    - D. NAT thay đổi địa chỉ IP nguồn rồi chuyển tiếp gói tới máy đích cuối.
    - *Giải thích:* Đáp án đúng: Đúng, đây là vai trò báo lỗi và chẩn đoán của ICMP.
- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:4ca3f515` — Giao thức **ICMP** (Internet Control Message Protocol) luôn gửi các bản tin thông báo lỗi (ví dụ `Destination Unreachab…
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 4ca3f515]` `id:1c891b28` — Trong chương trình traceroute, máy nguồn gửi các gói tin với TTL tăng dần. Khi một router trung gian giảm TTL xuống 0,…
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 4ca3f515]` `id:1f134d63` — Khi xảy ra sự cố không tìm thấy đường tới đích tại một Router trên mạng, thông báo lỗi **`ICMP Destination Unreachable`…
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 4ca3f515]` `id:4b5705d0` — Một router R nhận gói IPv4 từ host H gửi tới server S, nhưng TTL giảm về 0 nên R loại bỏ gói và tạo bản tin ICMP Time E…

### `[t7]` Bẫy thi thường gặp — `mmt_ch3_t01__t7` (1 đại diện + 1 mở rộng)

Router không chỉ có một địa chỉ IP cho toàn thiết bị; mỗi giao diện thuộc một mạng riêng thường có địa chỉ IP riêng thuộc mạng đó.

- `[ĐẠI DIỆN]` (id:`87b042ea` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p11`, `t7`])
  **Câu hỏi:** Một router nối ba mạng LAN riêng biệt, mỗi giao diện vào một LAN. Thông thường router cần tối thiểu bao nhiêu địa chỉ IP?
  - A. Hai địa chỉ IP, một cho LAN đầu và một dùng chung cho hai LAN còn lại.
  - B. Một địa chỉ IP duy nhất dùng chung cho cả ba giao diện nối ba mạng LAN.
  - C. Không cần địa chỉ IP nào, router chỉ dùng địa chỉ MAC để nối ba mạng LAN.
  - D. Ba địa chỉ IP, mỗi giao diện mang một địa chỉ thuộc mạng LAN mà nó nối vào. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi giao diện của router là một nút trên mạng LAN mà nó nối vào, nên ba giao diện trên ba LAN cần ba địa chỉ IP thuộc ba mạng tương ứng.
  - `[MỞ RỘNG của 87b042ea]` (id:`112470e2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p11`, `t7`])
    **Câu hỏi:** Một router biên có một cổng nối ISP qua mạng 203.0.113.0/30 và hai cổng nối hai mạng nội bộ 192.168.1.0/24, 192.168.2.0/24. Cách gán địa chỉ IP nào là đúng thông thường?
    - A. Chỉ gán một địa chỉ 192.168.1.1 dùng chung cho cả ba cổng để thực hiện định tuyến.
    - B. Gán ba địa chỉ IP, mỗi cổng một địa chỉ thuộc mạng mà cổng đó trực tiếp nối vào. ✅
    - C. Chỉ gán hai địa chỉ nội bộ, cổng nối ISP không cần IP vì chỉ chuyển tiếp gói tin.
    - D. Gán một địa chỉ MAC duy nhất thay cho địa chỉ IP trên cả ba cổng của router biên.
    - *Giải thích:* Đáp án đúng: Đúng, mỗi giao diện thuộc một mạng IP riêng nên cần địa chỉ riêng trong mạng đó.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch3_t01__p8` (1 đại diện + 1 mở rộng)

**Chuyển mạch mạch ảo:** Khi thiết lập kết nối, mạng chọn một **tuyến cố định** và cài trạng thái chuyển tiếp tại các nút trên tuyến. Gói tin mang nhãn **VCI** ngắn; VCI chỉ có ý nghĩa **cục bộ trên từng liên kết** và được tra trong bảng chuyển tiếp, thường theo cặp cổng vào–VCI vào, để xác định cổng ra và VCI mới.

- ↪ *(Xem đầy đủ tại `t6`)* `[ĐẠI DIỆN]` `id:41556cd0` — Vì sao trong chuyển mạch gói hướng kết nối, bảng chuyển tiếp tại các Router lại sử dụng nhãn **VCI (Virtual Circuit Ide…
  - ↪ *(Xem đầy đủ tại `t6`)* `[MỞ RỘNG của 41556cd0]` `id:678d7ae3` — Một mạch ảo đã được thiết lập qua R1–R2–R3. Gói tin tới R2 trên cổng vào 2 mang VCI = 17, trong khi một mạch ảo khác cũ…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch3_t01__p9` (1 đại diện + 1 mở rộng)

**Xử lý IP tại máy nhận:** Máy đích kiểm tra **Header Checksum** và hủy gói nếu sai. Nếu gói bị phân mảnh, máy đích **tái lắp các mảnh** thành datagram hoàn chỉnh; sau đó dùng trường `Protocol` để chuyển payload lên đúng giao thức tầng trên, chẳng hạn TCP, UDP hoặc ICMP.

- `[ĐẠI DIỆN]` (id:`eac3f376` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Khi nhận một gói dữ liệu ở tầng Mạng, giao thức **IP** ở phía nhận thực hiện công việc nào sau đây?
  - A. Kiểm tra payload bằng Hamming, sửa bit lỗi, rồi giao dữ liệu theo trường Protocol.
  - B. Gửi ACK về nút gửi, chờ xác nhận, rồi giao payload theo trường Protocol.
  - C. Thêm header Ethernet và địa chỉ MAC, rồi giao payload theo trường Protocol.
  - D. Kiểm tra header checksum, lắp ráp mảnh nếu cần, rồi giao payload theo trường Protocol. ✅
  - *Giải thích:* Đáp án đúng: Đúng. IP kiểm tra tính toàn vẹn của header, tái lắp các mảnh nếu gói bị phân mảnh, rồi dùng trường Protocol để chuyển payload lên giao thức tầng trên tương ứng.
  - `[MỞ RỘNG của eac3f376]` (id:`7576fbd2` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p9`])
    **Câu hỏi:** Một router trung gian nhận được gói IPv4 hợp lệ hướng tới mạng đích ở xa. Xử lý đúng tại router này là gì?
    - A. Lắp ráp các mảnh, bỏ header IP và giao payload cho giao thức ghi trong trường Protocol.
    - B. Giảm TTL, tra bảng chuyển tiếp, tính lại header checksum và chuyển gói qua cổng ra phù hợp. ✅
    - C. Gửi ACK cho trạm nguồn, chờ xác nhận rồi mới chuyển gói qua cổng ra phù hợp với mạng đích.
    - D. Kiểm tra toàn bộ payload, sửa bit lỗi bằng mã Hamming rồi chuyển gói qua cổng ra phù hợp.
    - *Giải thích:* Đáp án đúng: Đúng, router tra bảng chuyển tiếp, giảm TTL, cập nhật header checksum rồi chuyển gói đi.

### `[p10]` Nguyên lý cốt lõi — `mmt_ch3_t01__p10` (1 đại diện + 1 mở rộng)

**Không gửi ICMP error trong một số trường hợp:** Không tạo bản tin lỗi ICMP để đáp lại một **bản tin lỗi ICMP khác**, một **mảnh không phải mảnh đầu tiên**, hoặc gói có địa chỉ đích **multicast/broadcast**. Quy tắc này tránh vòng lặp báo lỗi và bão ICMP do nhiều máy cùng phản hồi.

- `[ĐẠI DIỆN]` (id:`82d1268f` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`])
  **Câu hỏi:** Theo quy tắc tránh bão ICMP, trường hợp nào sau đây không tạo thêm bản tin ICMP error?
  - A. Gói UDP tới cổng không có tiến trình lắng nghe, đích là unicast và không bị phân mảnh.
  - B. Gói gây lỗi là ICMP error, mảnh không phải mảnh đầu, hoặc đích là multicast/broadcast. ✅
  - C. Gói unicast hết TTL tại router trung gian, đích là unicast và không bị phân mảnh.
  - D. Gói unicast không có tuyến tới mạng đích, đích là unicast và không bị phân mảnh.
  - *Giải thích:* Đáp án đúng: Đúng: Để tránh vòng lặp và bão thông báo, không gửi ICMP error đáp lại một ICMP error, một mảnh không phải mảnh đầu, hoặc gói có đích multicast/broadcast.
  - `[MỞ RỘNG của 82d1268f]` (id:`eae0ac27` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`])
    **Câu hỏi:** Một router gặp sự cố khi xử lý bốn gói tin khác nhau. Theo quy tắc tránh bão ICMP, gói tin nào sẽ bị loại bỏ mà không phát sinh bản tin ICMP error gửi về nguồn?
    - A. Gói unicast có DF=1 nhưng kích thước vượt quá MTU của liên kết ra tiếp theo.
    - B. Gói unicast hết TTL khi tới router và chưa đến được mạng đích cuối cùng.
    - C. Gói có địa chỉ đích multicast gặp lỗi chuyển tiếp tại router trung gian này. ✅
    - D. Gói unicast tới mạng đích không có tuyến trong bảng định tuyến của router.
    - *Giải thích:* Đáp án đúng: Đúng: lỗi trên gói multicast không tạo ICMP error để tránh bão phản hồi.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch3_t01__p11` (1 đại diện + 1 mở rộng)

**Địa chỉ IP của router:** Mỗi giao diện router nối vào một mạng IP riêng cần có một **địa chỉ IP thuộc mạng đó**. Vì vậy, router thường có nhiều địa chỉ IP, mỗi địa chỉ gắn với một giao diện và mạng trực tiếp kết nối tương ứng.

- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:87b042ea` — Một router nối ba mạng LAN riêng biệt, mỗi giao diện vào một LAN. Thông thường router cần tối thiểu bao nhiêu địa chỉ I…
  - ↪ *(Xem đầy đủ tại `t7`)* `[MỞ RỘNG của 87b042ea]` `id:112470e2` — Một router biên có một cổng nối ISP qua mạng 203.0.113.0/30 và hai cổng nối hai mạng nội bộ 192.168.1.0/24, 192.168.2.0…

---

## 4.2. Địa chỉ IPv4 & phân lớp

- **`topic_id`:** `mmt_ch3_t02` · **`topic` (tên chuẩn DB):** `Địa chỉ IPv4 & phân lớp` · **Blocks:** 17

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t02__f1` (4 đại diện + 5 mở rộng)

| Lớp | Bit đầu | Octet 1 | Mask mặc định | Vai trò |
| --- | --- | --- | --- | --- |
| A | `0` | `0 – 127` | `255.0.0.0` (/8) | Unicast mạng rất lớn |
| B | `10` | `128 – 191` | `255.255.0.0` (/16) | Unicast mạng vừa |
| C | `110` | `192 – 223` | `255.255.255.0` (/24) | Unicast mạng nhỏ |
| D | `1110` | `224 – 239` | Không có | **Multicast** |
| E | `1111` | `240 – 255` | Không có | Nghiên cứu / dự phòng |

**Công thức CIDR:** Địa chỉ mạng $= IP \mathbin{\&} Mask$; Broadcast $=$ địa chỉ mạng với mọi bit host bằng 1; kích thước khối tại octet ranh giới $=2^{8-k}$. Ví dụ gộp tuyến: `192.168.0.0/24` đến `192.168.3.0/24` có thể gộp thành `192.168.0.0/22` nếu đủ bốn khối liên tục và căn chỉnh đúng.

- `[ĐẠI DIỆN]` (id:`2422ca8b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Theo phân lớp IPv4 truyền thống, dải octet đầu và mặt nạ mặc định (nếu có) của các lớp A–E nào đúng?
  - A. A: `0–127`, `/8`; B: `128–191`, `/16`; C: `192–223`, `/24`; D: `224–239`, multicast; E: `240–255`, dự phòng. ✅
  - B. A: `0–127`, `/24`; B: `128–191`, `/16`; C: `192–223`, `/8`; D: `224–239`, multicast; E: `240–255`, dự phòng.
  - C. A: `0–127`, `/8`; B: `192–223`, `/16`; C: `128–191`, `/24`; D: `224–239`, multicast; E: `240–255`, dự phòng.
  - D. A: `0–127`, `/8`; B: `128–191`, `/16`; C: `192–223`, `/24`; D: `240–255`, multicast; E: `224–239`, dự phòng.
  - *Giải thích:* Đáp án đúng: Các bit đầu $0$, $10$, $110$, $1110$, $1111$ lần lượt cho ra đúng các dải A–E, và chỉ A, B, C có mặt nạ mặc định $/8$, $/16$, $/24$.
  - `[MỞ RỘNG của 2422ca8b]` (id:`2e5139a4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một kỹ thuật viên ghi lại bốn địa chỉ IPv4: 172.16.5.4, 193.5.6.7, 239.1.1.1 và 241.2.3.4. Theo phân lớp truyền thống, nhận định nào đúng về lớp, mặt nạ mặc định hoặc mục đích của chúng?
    - A. 172.16.5.4 thuộc lớp A, /8; 193.5.6.7 thuộc lớp B, /16; 239.1.1.1 thuộc lớp D, multicast; 241.2.3.4 thuộc lớp E, dự phòng.
    - B. 172.16.5.4 thuộc lớp B, /16; 193.5.6.7 thuộc lớp C, /24; 239.1.1.1 thuộc lớp E, dự phòng; 241.2.3.4 thuộc lớp D, multicast.
    - C. 172.16.5.4 thuộc lớp B, /16; 193.5.6.7 thuộc lớp C, /24; 239.1.1.1 thuộc lớp D, multicast; 241.2.3.4 thuộc lớp E, dự phòng. ✅
    - D. 172.16.5.4 thuộc lớp B, /24; 193.5.6.7 thuộc lớp C, /16; 239.1.1.1 thuộc lớp D, multicast; 241.2.3.4 thuộc lớp E, dự phòng.
    - *Giải thích:* Đáp án đúng: Đúng vì cả bốn địa chỉ đều được xếp lớp và gán mặt nạ hoặc mục đích chính xác.
- `[ĐẠI DIỆN]` (id:`259ae34f` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Khối địa chỉ nào trong hệ thống phân lớp IPv4 truyền thống cho phép cấp phát số lượng Host trên MỖI mạng (Network ID) lớn nhất?
  - A. Lớp B (`/16`): $2^{16}-2 = 65\,534$ host trên mỗi mạng.
  - B. Lớp C (`/24`): $2^{8}-2 = 254$ host trên mỗi mạng.
  - C. Lớp D (multicast): $2^{28}-2 = 268\,435\,454$ host trên mỗi mạng.
  - D. Lớp A (`/8`): $2^{24}-2 = 16\,777\,214$ host trên mỗi mạng. ✅
  - *Giải thích:* Đáp án đúng: Lớp A chỉ dùng $8$ bit cho phần mạng, để lại $24$ bit host; trừ địa chỉ network và broadcast còn $2^{24}-2$ host khả dụng, lớn nhất trong các lớp unicast.
  - `[MỞ RỘNG của 259ae34f]` (id:`cd046bf6` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một tổ chức cần cấp phát địa chỉ IPv4 phân lớp truyền thống cho một mạng duy nhất có ít nhất 100.000 host sử dụng được. Lớp địa chỉ nào đáp ứng yêu cầu này?
    - A. Lớp B (/16): 2^16 - 2 = 65.534 host, chưa đủ cho 100.000 host.
    - B. Lớp C (/24): 2^8 - 2 = 254 host, chưa đủ cho 100.000 host.
    - C. Lớp A (/8): 2^24 - 2 = 16.777.214 host, đủ cho 100.000 host. ✅
    - D. Lớp D (multicast): dùng cho truyền đa hướng, không cấp host unicast.
    - *Giải thích:* Đáp án đúng: Lớp A có 24 bit host nên tối đa 16.777.214 host, đáp ứng yêu cầu.
- `[ĐẠI DIỆN]` (id:`642a9737` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Cho địa chỉ `10.0.5.23 / 255.0.0.0`. Phần Network ID và phần Host ID của địa chỉ này theo cách phân lớp là gì?
  - A. Lớp B; Network ID `10.0.0.0`; phần host `5.23` theo mặt nạ `/16`.
  - B. Lớp A; Network ID `10.0.0.0`; phần host `0.5.23` theo mặt nạ `/8`. ✅
  - C. Lớp C; Network ID `10.0.5.0`; phần host `23` theo mặt nạ `/24`.
  - D. Lớp A; Network ID `10.0.5.0`; phần host `23` theo mặt nạ `/24`.
  - *Giải thích:* Đáp án đúng: Đúng vì $10$ thuộc lớp A với mặt nạ mặc định $/8$, nên $8$ bit đầu là phần mạng $10.0.0.0$ và $24$ bit còn lại là phần host $0.5.23$.
  - `[MỞ RỘNG của 642a9737]` (id:`7a5d7060` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Cho địa chỉ 172.31.14.96 / 255.255.0.0. Phần Network ID và phần Host ID của địa chỉ này theo cách phân lớp là gì?
    - A. Lớp A; Network ID 172.0.0.0; phần host 31.14.96 theo mặt nạ /8.
    - B. Lớp C; Network ID 172.31.14.0; phần host 96 theo mặt nạ /24.
    - C. Lớp B; Network ID 172.31.0.0; phần host 14.96 theo mặt nạ /16. ✅
    - D. Lớp B; Network ID 172.31.14.0; phần host 96 theo mặt nạ /24.
    - *Giải thích:* Đáp án đúng: Đúng vì 172 thuộc lớp B, dùng /16 nên Network ID là 172.31.0.0.
- `[ĐẠI DIỆN]` (id:`fd6312d5` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Byte đầu tiên của một địa chỉ IPv4 có dạng nhị phân là **`10110111`**. Địa chỉ này thuộc lớp nào theo phân lớp truyền thống?
  - A. Lớp D
  - B. Lớp A
  - C. Lớp B ✅
  - D. Lớp C
  - *Giải thích:* Đáp án đúng: Đúng: Hai bit đầu là $10$, dấu hiệu của Lớp B; đồng thời $10110111_2 = 183$, nằm trong khoảng $128$–$191$.
  - `[MỞ RỘNG của fd6312d5]` (id:`3ffde216` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Khi kiểm tra một địa chỉ IPv4, người quản trị thấy byte đầu tiên có dạng nhị phân 11100101. Nếu xét theo phân lớp truyền thống, đây là địa chỉ thuộc lớp nào?
    - A. Lớp B
    - B. Lớp C
    - C. Lớp E
    - D. Lớp D ✅
    - *Giải thích:* Đáp án đúng: Đúng, tiền tố 1110 là dấu hiệu nhận biết của lớp D.
  - `[MỞ RỘNG của fd6312d5]` (id:`a9a0f7cd` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một địa chỉ IPv4 có octet đầu tiên viết ở dạng nhị phân là 11001010. Theo cách phân lớp truyền thống, địa chỉ này thuộc lớp nào?
    - A. Lớp A
    - B. Lớp B
    - C. Lớp C ✅
    - D. Lớp D
    - *Giải thích:* Đáp án đúng: Đúng, tiền tố 110 là dấu hiệu nhận biết của lớp C.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t02__p1` (2 đại diện + 4 mở rộng)

Địa chỉ IPv4 dài 32 bit ($2^{32} \approx 4{,}29$ tỉ địa chỉ), chia thành 4 octet thập phân có dấu chấm (mỗi octet $0..255$, không viết số 0 vô nghĩa ở đầu).

- `[ĐẠI DIỆN]` (id:`1ed8b9a7` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Không gian địa chỉ của giao thức IPv4 có độ dài bao nhiêu bit và tạo ra tối đa bao nhiêu địa chỉ?
  - A. $48\text{ bit}$, tương ứng $2^{48} = 281\,474\,976\,710\,656$ địa chỉ.
  - B. $32\text{ bit}$, tương ứng $2^{32} = 4\,294\,967\,296$ địa chỉ. ✅
  - C. $128\text{ bit}$, tương ứng $2^{128} \approx 3{,}4 \times 10^{38}$ địa chỉ.
  - D. $16\text{ bit}$, tương ứng $2^{16} = 65\,536$ địa chỉ trong không gian.
  - *Giải thích:* Đáp án đúng: IPv4 gồm $4$ octet, mỗi octet $8$ bit, nên tổng cộng $32$ bit và có $2^{32}$ tổ hợp địa chỉ.
  - `[MỞ RỘNG của 1ed8b9a7]` (id:`9f8867d0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong phân lớp địa chỉ IPv4 truyền thống, lớp địa chỉ nào được dành riêng cho truyền đa hướng (multicast) và có các bit đầu cố định là 1110?
    - A. Lớp A, với bit đầu tiên cố định là 0 và được dùng cho địa chỉ unicast.
    - B. Lớp B, với hai bit đầu cố định là 10 và được dùng cho địa chỉ unicast.
    - C. Lớp D, với bốn bit đầu cố định là 1110 và được dùng cho multicast. ✅
    - D. Lớp E, với bốn bit đầu cố định là 1111 và được dành để dự trữ.
    - *Giải thích:* Đáp án đúng: Đúng: lớp D bắt đầu bằng 1110 và dành cho multicast.
- `[ĐẠI DIỆN]` (id:`203bee5b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong các chuỗi sau, chuỗi nào là địa chỉ IPv4 dạng thập phân có dấu chấm viết đúng quy ước chuẩn (mỗi octet 0–255, không có số 0 đứng đầu trừ chính số 0)?
  - A. `75.45.301.14`
  - B. `11100010.23.14.67`
  - C. `111.56.045.78`
  - D. `192.168.10.254` ✅
  - *Giải thích:* Đáp án đúng: Cả bốn octet đều nằm trong khoảng $0$–$255$ và không có số $0$ đứng đầu, nên đây là dạng viết chuẩn.
  - `[MỞ RỘNG của 203bee5b]` (id:`ed4540cc` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Khi cấu hình địa chỉ tĩnh cho máy in, hệ thống kiểm tra theo quy ước thập phân có dấu chấm chuẩn: đúng 4 octet, mỗi octet từ 0 đến 255 và không có số 0 đứng đầu trừ chính số 0. Chuỗi nào sẽ được hệ thống chấp nhận?
    - A. 010.24.135.6
    - B. 10.24.135.66 ✅
    - C. 10.24.135.266
    - D. 10.24.135.6.7
    - *Giải thích:* Đáp án đúng: Đúng vì có đủ 4 octet, mọi octet đều nằm trong khoảng 0–255 và không có số 0 đứng đầu.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của cc9d6d10]` (id:`4fb6f944` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Cặp địa chỉ IPv4 đặc biệt nào tương ứng đúng với địa chỉ **Loopback** (kiểm tra ngăn xếp TCP/IP cục bộ) và địa chỉ **Limited Broadcast** (quảng bá trong LAN hiện tại)?
    - A. `127.0.0.1` và `255.255.255.255`. ✅
    - B. `0.0.0.0` và `192.168.1.1`.
    - C. `127.0.0.1` và `169.254.0.1`.
    - D. `10.0.0.1` và `255.255.255.255`.
    - *Giải thích:* Đáp án đúng: Đúng: 127.0.0.1 (dải 127.0.0.0/8) là địa chỉ loopback nội bộ; 255.255.255.255 là limited broadcast không vượt qua Router.
  - `[MỞ RỘNG của cc9d6d10]` (id:`d0e28533` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một kỹ thuật viên ping địa chỉ 127.45.6.7 trên chính máy của mình và đồng thời gửi gói tin tới 255.255.255.255 trong LAN. Nhận định nào đúng về hai địa chỉ này?
    - A. Cả hai địa chỉ đều phải được router chuyển tiếp ra mạng ngoài để tới đích.
    - B. Địa chỉ đầu chỉ hợp lệ khi đúng là 127.0.0.1, địa chỉ sau là địa chỉ unicast.
    - C. Địa chỉ đầu thuộc dải loopback 127.0.0.0/8, địa chỉ sau là limited broadcast. ✅
    - D. Địa chỉ đầu là link-local khi mất DHCP, địa chỉ sau là địa chỉ loopback.
    - *Giải thích:* Đáp án đúng: Đúng, vì 127.45.6.7 thuộc dải loopback 127.0.0.0/8 và 255.255.255.255 là limited broadcast.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t02__t1` (1 đại diện + 1 mở rộng)

Nhầm `172.32.x.x` là Private IP — dải Private lớp B chỉ đến `172.31.255.255` (`/12`)!

- `[ĐẠI DIỆN]` (id:`9795838a` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Trong các địa chỉ IPv4 dưới đây, địa chỉ nào **KHÔNG** thuộc dải địa chỉ riêng lớp B (`172.16.0.0/12`) theo chuẩn RFC 1918?
  - A. `172.16.255.254`
  - B. `172.24.10.5`
  - C. `172.31.255.254`
  - D. `172.32.0.1` ✅
  - *Giải thích:* Đáp án đúng: Dải Private lớp B là 172.16.0.0/12, chạy từ 172.16.0.0 đến đúng 172.31.255.255. Địa chỉ 172.32.0.1 nằm ngoài dải và là Public IP. | Dải Private lớp B là 172.16.0.0/12, chạy từ 172.16.0.0 đến đúng 172.31.255.255. Địa chỉ 172.32.0.1 nằm ngoài dải và là Public IP.
  - `[MỞ RỘNG của 9795838a]` (id:`e78d2c1d` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một kỹ thuật viên muốn chọn địa chỉ LAN riêng theo RFC 1918 thuộc dải $172.16.0.0/12$ cho chi nhánh mới. Địa chỉ nào dưới đây KHÔNG thể dùng vì nằm ngoài dải riêng này, dù cũng bắt đầu bằng $172$?
    - A. $172.15.10.1$ ✅
    - B. $172.20.10.1$
    - C. $172.28.10.1$
    - D. $172.31.10.1$
    - *Giải thích:* Đáp án đúng: Đúng: octet thứ hai là $15$, nhỏ hơn giới hạn dưới $16$ nên nằm ngoài dải.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t02__p2` (8 đại diện + 8 mở rộng)

Phân lớp IPv4 truyền thống (Classful) nhận diện qua các bit đầu của octet thứ nhất: Lớp A (`0...`: 0–127, `/8`), Lớp B (`10...`: 128–191, `/16`), Lớp C (`110...`: 192–223, `/24`), Lớp D Multicast (`1110...`: 224–239), Lớp E Dự phòng (`1111...`: 240–255).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2422ca8b` — Theo phân lớp IPv4 truyền thống, dải octet đầu và mặt nạ mặc định (nếu có) của các lớp A–E nào đúng?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 2422ca8b]` `id:2e5139a4` — Một kỹ thuật viên ghi lại bốn địa chỉ IPv4: 172.16.5.4, 193.5.6.7, 239.1.1.1 và 241.2.3.4. Theo phân lớp truyền thống,…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:259ae34f` — Khối địa chỉ nào trong hệ thống phân lớp IPv4 truyền thống cho phép cấp phát số lượng Host trên MỖI mạng (Network ID) l…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 259ae34f]` `id:cd046bf6` — Một tổ chức cần cấp phát địa chỉ IPv4 phân lớp truyền thống cho một mạng duy nhất có ít nhất 100.000 host sử dụng được.…
- `[ĐẠI DIỆN]` (id:`2b49abf4` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Hai địa chỉ IPv4 `11000001 10000011 00011011 11111111` và `14.23.120.8` lần lượt thuộc lớp nào theo phân lớp truyền thống?
  - A. Lớp C và Lớp C
  - B. Lớp C và Lớp A ✅
  - C. Lớp B và Lớp A
  - D. Lớp D và Lớp B
  - *Giải thích:* Đáp án đúng: Octet đầu của địa chỉ thứ nhất là $11000001_2 = 193$, bắt đầu bằng $110$ nên thuộc lớp C; octet đầu $14$ của địa chỉ thứ hai thuộc lớp A.
  - `[MỞ RỘNG của 2b49abf4]` (id:`728d97b6` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Hai địa chỉ IPv4 10101100 00010001 00100010 00000001 và 203.45.67.89 lần lượt thuộc lớp nào theo phân lớp truyền thống?
    - A. Lớp A và Lớp C
    - B. Lớp B và Lớp C ✅
    - C. Lớp B và Lớp D
    - D. Lớp C và Lớp B
    - *Giải thích:* Đáp án đúng: Đúng: 172 thuộc Lớp B và 203 thuộc Lớp C.
- `[ĐẠI DIỆN]` (id:`2fd635f7` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`, `p5`])
  **Câu hỏi:** Xét phân lớp IPv4 truyền thống (không chia mạng con), địa chỉ nào là địa chỉ broadcast của một mạng lớp B?
  - A. `149.6.255.255` ✅
  - B. `149.255.255.254`
  - C. `149.6.7.255`
  - D. `221.218.253.255`
  - *Giải thích:* Đáp án đúng: $149$ thuộc lớp B với $16$ bit mạng và $16$ bit host; phần host $255.255$ toàn bit $1$ nên đây là broadcast của mạng $149.6.0.0$.
  - `[MỞ RỘNG của 2fd635f7]` (id:`66c2ac7f` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`, `p5`])
    **Câu hỏi:** Trong cách phân lớp IPv4 truyền thống, không xét chia mạng con, địa chỉ nào sau đây là địa chỉ broadcast của một mạng lớp B?
    - A. 154.20.255.254
    - B. 154.20.255.255 ✅
    - C. 154.20.31.255
    - D. 226.20.255.255
    - *Giải thích:* Đáp án đúng: Octet đầu 154 thuộc lớp B và hai octet cuối 255.255 cho thấy toàn bộ phần host bằng 1.
- `[ĐẠI DIỆN]` (id:`56c8df68` · diff:`medium` · type:`scenario_cli` · tier:`tier2` · neo:[`p2`, `p4`])
  **Câu hỏi:** Xét địa chỉ đích 255.255.255.255 và 224.0.0.1 trong IPv4. Phát biểu nào đúng về phạm vi gửi, không giả định mọi máy đều trả lời ping?
  - A. 255.255.255.255 là multicast tới nhóm mọi host trên liên kết; 224.0.0.1 là limited broadcast trong miền cục bộ.
  - B. Cả hai đều là broadcast được router chuyển tiếp sang mọi subnet kề trong mạng nội bộ.
  - C. Cả hai đều là unicast đặc biệt và router sẽ chuyển tiếp tới một máy đích cụ thể.
  - D. 255.255.255.255 là limited broadcast cục bộ; 224.0.0.1 là multicast nhóm mọi host trên liên kết. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Limited broadcast không được router chuyển tiếp; 224.0.0.1 là nhóm multicast all-hosts trên liên kết cục bộ. Nhiều hệ điều hành bỏ qua ICMP Echo gửi tới broadcast nên phản hồi ping không được bảo đảm.
- `[ĐẠI DIỆN]` (id:`57b637ed` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong các địa chỉ IPv4 sau đây, địa chỉ nào thuộc dải **Multicast (Lớp D)**?
  - A. `8.8.8.8`
  - B. `127.0.0.1`
  - C. `224.0.0.25` ✅
  - D. `192.168.1.1`
  - *Giải thích:* Đáp án đúng: Octet đầu $224$ bắt đầu bằng $1110$ và nằm ở đầu dải $224$–$239$ của lớp D, đúng là địa chỉ multicast.
  - `[MỞ RỘNG của 57b637ed]` (id:`648dc9d1` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một máy được gán địa chỉ IPv4 172.20.5.9. Theo cách phân lớp địa chỉ truyền thống, địa chỉ này thuộc lớp nào?
    - A. Lớp A, vì octet đầu tiên nằm trong khoảng 1–126
    - B. Lớp B, vì octet đầu tiên nằm trong khoảng 128–191 ✅
    - C. Lớp C, vì octet đầu tiên nằm trong khoảng 192–223
    - D. Lớp D, vì octet đầu tiên nằm trong khoảng 224–239
    - *Giải thích:* Đáp án đúng: Đúng, vì 172 nằm trong khoảng octet đầu tiên 128–191 của lớp B.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:642a9737` — Cho địa chỉ `10.0.5.23 / 255.0.0.0`. Phần Network ID và phần Host ID của địa chỉ này theo cách phân lớp là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 642a9737]` `id:7a5d7060` — Cho địa chỉ 172.31.14.96 / 255.255.0.0. Phần Network ID và phần Host ID của địa chỉ này theo cách phân lớp là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fd6312d5` — Byte đầu tiên của một địa chỉ IPv4 có dạng nhị phân là **`10110111`**. Địa chỉ này thuộc lớp nào theo phân lớp truyền t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fd6312d5]` `id:3ffde216` — Khi kiểm tra một địa chỉ IPv4, người quản trị thấy byte đầu tiên có dạng nhị phân 11100101. Nếu xét theo phân lớp truyề…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fd6312d5]` `id:a9a0f7cd` — Một địa chỉ IPv4 có octet đầu tiên viết ở dạng nhị phân là 11001010. Theo cách phân lớp truyền thống, địa chỉ này thuộc…

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t02__t2` (1 đại diện + 1 mở rộng)

Quên loại trừ địa chỉ Network (phần host toàn 0) và Broadcast (phần host toàn 1) khi chọn địa chỉ gán hợp lệ cho Host.

- `[ĐẠI DIỆN]` (id:`397b00bb` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p6`, `t2`, `t3`])
  **Câu hỏi:** Trong các địa chỉ IPv4 kèm tiền tố dưới đây, địa chỉ nào **CÓ THỂ gán hợp lệ cho một giao diện máy trạm (Host)**?
  - A. `10.64.0.0/9` ✅
  - B. `230.146.21.45/28`
  - C. `192.168.1.0/24`
  - D. `10.64.0.0/12`
  - *Giải thích:* Đáp án đúng: Với $/9$, mạng chứa địa chỉ này là $10.0.0.0/9$ và broadcast là $10.127.255.255$; $10.64.0.0$ nằm giữa dải nên phần host không toàn $0$ hay toàn $1$ và gán cho host được.
  - `[MỞ RỘNG của 397b00bb]` (id:`9f65a1fe` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p6`, `t2`])
    **Câu hỏi:** Một quản trị viên cần gán địa chỉ IPv4 cho một máy trạm. Lựa chọn nào dưới đây là hợp lệ?
    - A. 192.168.64.0/18
    - B. 192.168.64.0/17 ✅
    - C. 239.10.20.30/16
    - D. 172.31.255.255/12
    - *Giải thích:* Đáp án đúng: Đúng: với /17, phần Host của 192.168.64.0 không toàn 0 cũng không toàn 1 nên gán được cho Host.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t02__p3` (3 đại diện + 2 mở rộng)

3 dải IP riêng (Private IP — RFC 1918, không định tuyến công cộng trên Internet): `10.0.0.0/8`, `172.16.0.0/12` (172.16.0.0–172.31.255.255), `192.168.0.0/16`.

- `[ĐẠI DIỆN]` (id:`89314580` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Ba khối địa chỉ IP riêng (Private IP) theo chuẩn RFC 1918 được dùng tự do trong mạng LAN nội bộ (không định tuyến công cộng trên Internet) là những khối nào?
  - A. `10.0.0.0/8`, `172.16.0.0/16` và `192.168.0.0/24`
  - B. `11.0.0.0/8`, `172.32.0.0/12` và `192.169.0.0/16`
  - C. `127.0.0.0/8`, `224.0.0.0/4` và `169.254.0.0/16`
  - D. `10.0.0.0/8`, `172.16.0.0/12` và `192.168.0.0/16` ✅
  - *Giải thích:* Đáp án đúng: Đúng vì RFC 1918 quy định đúng ba khối riêng là $10.0.0.0/8$, $172.16.0.0/12$ và $192.168.0.0/16$.
  - `[MỞ RỘNG của 89314580]` (id:`fdf94a0e` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một quản trị viên muốn cấp cho máy trạm trong LAN một địa chỉ riêng thuộc khối 172.16.0.0/12 theo RFC 1918. Địa chỉ nào sau đây thỏa mãn yêu cầu đó?
    - A. 172.15.254.20
    - B. 172.32.10.20
    - C. 172.31.254.20 ✅
    - D. 172.33.10.20
    - *Giải thích:* Đáp án đúng: Đúng, octet thứ hai bằng 31 vẫn nằm trong khoảng 16–31 của khối 172.16.0.0/12.
- `[ĐẠI DIỆN]` (id:`d3d3b48c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Dải địa chỉ IPv4 nào sau đây KHÔNG thuộc nhóm địa chỉ riêng (Private IP theo RFC 1918)?
  - A. 8.8.8.0/24. ✅
  - B. 10.0.0.0/8.
  - C. 172.16.0.0/12.
  - D. 192.168.0.0/16.
  - *Giải thích:* Đáp án đúng: Đúng: 8.8.8.0/24 là dải IP công cộng (thuộc Google Public DNS), còn 10.0.0.0/8, 172.16.0.0/12 và 192.168.0.0/16 là 3 dải IP riêng theo RFC 1918.
- `[ĐẠI DIỆN]` (id:`edf6a1ec` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `p7`])
  **Câu hỏi:** Trong các địa chỉ IPv4 sau đây, địa chỉ nào là **địa chỉ IP công cộng (Public IP) định tuyến hợp lệ trên Internet**?
  - A. `127.0.0.1/8`
  - B. `169.254.1.1/16`
  - C. `12.34.56.78/8` ✅
  - D. `192.168.1.1/24`
  - *Giải thích:* Đáp án đúng: Đúng: 12.34.56.78 không thuộc các dải private, loopback hay link-local, nên là địa chỉ công cộng có thể định tuyến trên Internet.
  - `[MỞ RỘNG của edf6a1ec]` (id:`48bb5d5d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `p7`])
    **Câu hỏi:** Một doanh nghiệp muốn cấp địa chỉ IPv4 riêng (Private IP) cho các máy trong mạng LAN nội bộ, không định tuyến trực tiếp trên Internet. Địa chỉ nào sau đây thuộc dải địa chỉ riêng theo RFC 1918?
    - A. 172.32.10.5/16
    - B. 172.20.10.5/16 ✅
    - C. 169.254.10.5/16
    - D. 224.20.10.5/16
    - *Giải thích:* Đáp án đúng: Đúng, 172.20.10.5 nằm trong dải riêng 172.16.0.0/12 dành cho mạng nội bộ.

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t02__t3` (1 đại diện + 0 mở rộng)

Không xác định mạng /9 hoặc /12 theo ranh giới octet: /9 chia octet thứ hai thành khối 128, còn /12 chia thành khối 16.

- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:397b00bb` — Trong các địa chỉ IPv4 kèm tiền tố dưới đây, địa chỉ nào **CÓ THỂ gán hợp lệ cho một giao diện máy trạm (Host)**?

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t02__p4` (4 đại diện + 3 mở rộng)

Các địa chỉ đặc biệt: `0.0.0.0/32` (chính máy này khi chưa có IP; tuyến mặc định là `0.0.0.0/0`), `127.0.0.0/8` (Loopback kiểm tra nội bộ), `255.255.255.255/32` (Limited Broadcast — chỉ lan trong LAN cục bộ, không bao giờ đi qua Router), và **Default Gateway** (địa chỉ IP giao diện Router nội bộ nơi máy trạm gửi gói khi đích nằm ngoài subnet của mình).

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:56c8df68` — Xét địa chỉ đích 255.255.255.255 và 224.0.0.1 trong IPv4. Phát biểu nào đúng về phạm vi gửi, không giả định mọi máy đều…
- `[ĐẠI DIỆN]` (id:`5a53add4` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Phát biểu nào sau đây **ĐÚNG** đối với một gói tin IPv4 có địa chỉ đích là **`255.255.255.255`**?
  - A. Directed broadcast tới một mạng xa; router chuyển tiếp sang mạng đích đó.
  - B. Loopback trong chính máy gửi; gói không rời ngăn xếp mạng của máy gửi.
  - C. Limited broadcast trong cùng mạng con; router không chuyển tiếp sang mạng khác. ✅
  - D. Multicast tới một nhóm máy đã đăng ký; router chuyển tiếp theo cây multicast.
  - *Giải thích:* Đáp án đúng: Đúng vì $255.255.255.255/32$ là limited broadcast, chỉ lan truyền trong mạng cục bộ và router không chuyển tiếp sang mạng khác.
  - `[MỞ RỘNG của 5a53add4]` (id:`32ebd47e` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một ứng dụng trên máy A gửi gói IPv4 tới địa chỉ đích 127.0.0.1. Phát biểu nào sau đây ĐÚNG về cách xử lý gói tin này?
    - A. Gói được phát broadcast tới mọi máy đang hoạt động trong cùng mạng con của A.
    - B. Gói được router chuyển tiếp tới mạng ở xa có chứa địa chỉ đích 127.0.0.1.
    - C. Gói được xử lý nội bộ ngay trong máy A và không truyền ra đường truyền vật lý. ✅
    - D. Gói được phát multicast tới nhóm máy đã đăng ký nhận địa chỉ đích 127.0.0.1.
    - *Giải thích:* Đáp án đúng: Đúng, vì 127.0.0.1 thuộc dải loopback 127.0.0.0/8 của chính máy gửi.
- `[ĐẠI DIỆN]` (id:`8f29119b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Dải địa chỉ IPv4 127.0.0.0/8 (phổ biến nhất là 127.0.0.1) được dành riêng cho mục đích nào?
  - A. Địa chỉ Loopback để kiểm tra nội bộ ngăn xếp mạng trên chính máy cục bộ. ✅
  - B. Địa chỉ Broadcast toàn cầu trên Internet.
  - C. Địa chỉ Multicast cho truyền hình trực tuyến.
  - D. Địa chỉ mặc định của mọi máy chủ DNS.
  - *Giải thích:* Đáp án đúng: Đúng: Gói gửi tới 127.0.0.1 được xử lý ngay trong ngăn xếp TCP/IP của chính máy, dùng để kiểm tra localhost mà không đi ra card mạng.
  - `[MỞ RỘNG của 8f29119b]` (id:`6d8551cb` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một kỹ thuật viên rút cáp mạng khỏi máy trạm rồi ping tới địa chỉ 127.10.20.30 nhưng vẫn nhận được phản hồi. Hiện tượng này xảy ra chủ yếu vì lý do nào?
    - A. Gói tin được chuyển qua cổng mặc định tới một máy chủ ở xa rồi quay trở lại máy trạm.
    - B. Địa chỉ này thuộc dải broadcast nên các máy khác trong mạng LAN sẽ trả lời thay máy trạm.
    - C. Toàn bộ dải 127.0.0.0/8 là loopback nên gói tin được xử lý ngay trong ngăn xếp mạng cục bộ. ✅
    - D. Địa chỉ này thuộc dải multicast nên bộ định tuyến sẽ nhân bản gói tin tới một nhóm máy nhận.
    - *Giải thích:* Đáp án đúng: Đúng, vì mọi địa chỉ trong 127.0.0.0/8 đều thuộc dải loopback của chính máy cục bộ.
- `[ĐẠI DIỆN]` (id:`cc9d6d10` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Ý nghĩa của các địa chỉ IPv4 đặc biệt `0.0.0.0/32`, `127.0.0.0/8` và `255.255.255.255/32` lần lượt là gì?
  - A. `0.0.0.0`: gateway mặc định; `127.0.0.0/8`: multicast; `255.255.255.255`: broadcast toàn Internet.
  - B. `0.0.0.0`: loopback nội bộ; `127.0.0.0/8`: máy chưa có IP; `255.255.255.255`: broadcast giới hạn.
  - C. `0.0.0.0`: máy này khi chưa có IP; `127.0.0.0/8`: loopback; `255.255.255.255`: broadcast giới hạn trong LAN. ✅
  - D. `0.0.0.0`: máy chưa có IP; `127.0.0.0/8`: broadcast giới hạn; `255.255.255.255`: loopback nội bộ.
  - *Giải thích:* Đáp án đúng: Đúng: 0.0.0.0/32 chỉ chính máy khi chưa có địa chỉ, 127.0.0.0/8 là loopback, và 255.255.255.255 là limited broadcast chỉ trong LAN.
  - `[MỞ RỘNG của cc9d6d10]` (id:`08e63d56` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một máy vừa khởi động gửi gói tin có địa chỉ nguồn 0.0.0.0, địa chỉ đích 255.255.255.255 để tìm máy chủ cấp địa chỉ; đồng thời máy vẫn ping thành công 127.0.0.1 dù đã rút cáp mạng. Nhận định nào sau đây là đúng?
    - A. Máy đã được cấp địa chỉ IP cố định, gói tin quảng bá sẽ được router chuyển tiếp ra Internet, còn địa chỉ 127.0.0.1 thuộc về card mạng vật lý.
    - B. Máy dùng địa chỉ loopback để xin cấp IP, gói tin quảng bá chỉ gửi tới một máy chủ xác định, còn địa chỉ 127.0.0.1 được truyền ra mạng LAN.
    - C. Máy chưa biết địa chỉ IP của mình, gói tin quảng bá giới hạn chỉ lan truyền trong LAN, còn địa chỉ 127.0.0.1 kiểm tra ngăn xếp giao thức nội bộ. ✅
    - D. Máy đang sử dụng địa chỉ gateway mặc định, gói tin gửi tới nhóm multicast trên Internet, còn địa chỉ 127.0.0.1 là địa chỉ quảng bá trong LAN.
    - *Giải thích:* Đáp án đúng: Đúng vì ba địa chỉ lần lượt thể hiện máy chưa có IP, quảng bá giới hạn trong LAN và kiểm tra nội bộ qua loopback.

### `[t4]` Bẫy thi thường gặp — `mmt_ch3_t02__t4` (1 đại diện + 1 mở rộng)

Thấy địa chỉ 169.254.x.x thường là dấu hiệu máy không nhận được DHCP; đây là APIPA/Link-Local, không phải Private IP RFC 1918 hay IP công cộng.

- `[ĐẠI DIỆN]` (id:`92d32844` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
  **Câu hỏi:** Địa chỉ IPv4 thuộc dải `169.254.0.0/16` (Link-Local / APIPA) tự động xuất hiện trên card mạng của hệ điều hành Windows/Linux trong tình huống nào?
  - A. Máy cấu hình IP tĩnh nhưng trùng địa chỉ với một máy khác trong cùng LAN.
  - B. Máy nhận IP từ DHCP thành công nhưng gateway không phân giải được tên miền.
  - C. Máy cần gửi multicast toàn cầu nhưng router biên chưa bật định tuyến multicast.
  - D. Máy cấu hình DHCP nhưng không nhận được phản hồi từ máy chủ DHCP nào. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Khi DHCP không phản hồi, hệ điều hành tự gán địa chỉ 169.254.x.x để máy vẫn giao tiếp được trong cùng liên kết cục bộ.
  - `[MỞ RỘNG của 92d32844]` (id:`5514a829` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`, `t4`])
    **Câu hỏi:** Một máy tự gán địa chỉ 169.254.18.7/16, một máy khác nối cùng switch tự gán 169.254.200.9/16. Nhận định nào đúng về hai máy này?
    - A. Chúng bắt buộc phải đi qua router mặc định mới có thể trao đổi dữ liệu với nhau.
    - B. Chúng thuộc hai mạng hoàn toàn khác nhau nên không thể trao đổi trực tiếp trong LAN.
    - C. Chúng có thể trao đổi trực tiếp trong liên kết cục bộ nhưng không định tuyến ra Internet. ✅
    - D. Chúng đang dùng địa chỉ công cộng nên có thể truy cập Internet mà không cần DHCP.
    - *Giải thích:* Đáp án đúng: Đúng: liên lạc được trong liên kết cục bộ nhưng không qua router ra Internet.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t02__p5` (1 đại diện + 1 mở rộng)

**Địa chỉ mạng và broadcast theo CIDR:** Với tiền tố `/p`, địa chỉ mạng thu được bằng phép **AND** giữa IP và subnet mask, tức giữ nguyên `p` bit đầu và đặt các bit host còn lại bằng 0; địa chỉ broadcast giữ nguyên phần tiền tố và đặt mọi bit host bằng 1. Khi tiền tố không trùng ranh giới octet, octet chứa ranh giới được chia thành các khối có kích thước $2^{8-k}$, trong đó $k$ là số bit mạng trong octet đó.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:2fd635f7` — Xét phân lớp IPv4 truyền thống (không chia mạng con), địa chỉ nào là địa chỉ broadcast của một mạng lớp B?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 2fd635f7]` `id:66c2ac7f` — Trong cách phân lớp IPv4 truyền thống, không xét chia mạng con, địa chỉ nào sau đây là địa chỉ broadcast của một mạng l…

### `[t5]` Bẫy thi thường gặp — `mmt_ch3_t02__t5` (1 đại diện + 1 mở rộng)

CIDR không chỉ dùng để chia subnet nhỏ hơn mà còn để cấp phát linh hoạt và gộp nhiều tuyến thành một tiền tố ngắn hơn.

- `[ĐẠI DIỆN]` (id:`878f50d5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
  **Câu hỏi:** Vì sao kiến trúc định địa chỉ không phân lớp (CIDR) ra đời thay thế cho việc chia lớp A, B, C cứng nhắc trước đây?
  - A. Để cấp phát khối địa chỉ linh hoạt theo nhu cầu và gộp tuyến nhằm thu nhỏ bảng định tuyến. ✅
  - B. Để tăng độ dài địa chỉ IP từ 32 bit lên 128 bit và mở rộng không gian địa chỉ toàn cầu.
  - C. Để loại bỏ subnet mask và xác định phần mạng chỉ bằng lớp của octet đầu tiên.
  - D. Để chuyển địa chỉ IPv4 sang dạng chữ cái và thay thế hoàn toàn cách viết thập phân.
  - *Giải thích:* Đáp án đúng: Đúng vì CIDR dùng độ dài tiền tố tùy ý để cấp phát khối địa chỉ vừa nhu cầu, đồng thời gộp nhiều tuyến thành một tiền tố chung nhằm thu nhỏ bảng định tuyến.
  - `[MỞ RỘNG của 878f50d5]` (id:`860f7d1f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`, `t5`])
    **Câu hỏi:** Một tổ chức cần khoảng 2.000 địa chỉ máy. Thay vì cấp một mạng lớp B /16 hoặc nhiều mạng lớp C /24 rời rạc, nhà cung cấp cấp một khối địa chỉ /21. Cách cấp phát này thể hiện ưu điểm nào của CIDR?
    - A. Cố định tiền tố theo octet đầu để router tự suy ra mặt nạ mạng mà không cần quảng bá.
    - B. Mở rộng địa chỉ IPv4 thành 128 bit để mỗi máy đều có một địa chỉ toàn cầu duy nhất.
    - C. Chọn độ dài tiền tố linh hoạt theo nhu cầu, giảm lãng phí và vẫn gộp được tuyến. ✅
    - D. Chia địa chỉ thành năm lớp A đến E để mỗi lớp phục vụ một quy mô mạng xác định.
    - *Giải thích:* Đáp án đúng: Đúng, tiền tố biến đổi giúp cấp phát sát nhu cầu và tổng hợp các tuyến thành tiền tố chung.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t02__p6` (1 đại diện + 1 mở rộng)

**Ranh giới subnet /9 và /12:** `/9` có mask `255.128.0.0`, octet thứ hai chỉ nhận các mốc `0` hoặc `128`; ví dụ `10.200.5.4/9` thuộc mạng `10.128.0.0` và có broadcast `10.255.255.255`. `/12` có mask `255.240.0.0`, octet thứ hai tăng theo bội số của `16`; ví dụ `172.20.5.4/12` thuộc mạng `172.16.0.0` và có broadcast `172.31.255.255`.

- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:397b00bb` — Trong các địa chỉ IPv4 kèm tiền tố dưới đây, địa chỉ nào **CÓ THỂ gán hợp lệ cho một giao diện máy trạm (Host)**?
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 397b00bb]` `id:9f65a1fe` — Một quản trị viên cần gán địa chỉ IPv4 cho một máy trạm. Lựa chọn nào dưới đây là hợp lệ?

### `[p7]` Nguyên lý cốt lõi — `mmt_ch3_t02__p7` (2 đại diện + 2 mở rộng)

**Link-Local/APIPA:** Dải `169.254.0.0/16` là địa chỉ **Link-Local** đặc biệt. Khi máy được cấu hình dùng DHCP nhưng không nhận được phản hồi từ máy chủ DHCP, hệ điều hành có thể tự cấp một địa chỉ APIPA trong dải này để giao tiếp trong cùng liên kết cục bộ. Địa chỉ APIPA không phải IP công cộng, không được định tuyến trên Internet và router không chuyển tiếp gói tin dùng địa chỉ này sang mạng khác; do đó `169.254.1.1/16` phải bị loại khi câu hỏi yêu cầu địa chỉ IP công cộng hoặc địa chỉ có thể định tuyến trên Internet.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:92d32844` — Địa chỉ IPv4 thuộc dải `169.254.0.0/16` (Link-Local / APIPA) tự động xuất hiện trên card mạng của hệ điều hành Windows/…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 92d32844]` `id:5514a829` — Một máy tự gán địa chỉ 169.254.18.7/16, một máy khác nối cùng switch tự gán 169.254.200.9/16. Nhận định nào đúng về hai…
- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:edf6a1ec` — Trong các địa chỉ IPv4 sau đây, địa chỉ nào là **địa chỉ IP công cộng (Public IP) định tuyến hợp lệ trên Internet**?
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của edf6a1ec]` `id:48bb5d5d` — Một doanh nghiệp muốn cấp địa chỉ IPv4 riêng (Private IP) cho các máy trong mạng LAN nội bộ, không định tuyến trực tiếp…

### `[p8]` Nguyên lý cốt lõi — `mmt_ch3_t02__p8` (1 đại diện + 1 mở rộng)

**Mục đích của CIDR:** CIDR dùng độ dài tiền tố linh hoạt thay cho các lớp cố định, cho phép cấp khối địa chỉ sát nhu cầu thực tế, giảm lãng phí địa chỉ và hạn chế cạn kiệt IPv4. Các khối liên tục, căn chỉnh đúng ranh giới còn có thể được **gộp tuyến** thành một tiền tố ngắn hơn, giúp thu nhỏ bảng định tuyến và giảm số mục router phải lưu trữ, xử lý.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:878f50d5` — Vì sao kiến trúc định địa chỉ không phân lớp (CIDR) ra đời thay thế cho việc chia lớp A, B, C cứng nhắc trước đây?
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 878f50d5]` `id:860f7d1f` — Một tổ chức cần khoảng 2.000 địa chỉ máy. Thay vì cấp một mạng lớp B /16 hoặc nhiều mạng lớp C /24 rời rạc, nhà cung cấ…

### `[p9]` Nguyên lý cốt lõi — `mmt_ch3_t02__p9` (1 đại diện + 1 mở rộng)

**3 công thức trích xuất khối CIDR bằng mặt nạ (MMT.pdf tr. 179):** Số địa chỉ $N = \text{NOT}(\text{mask}) + 1$; Địa chỉ đầu tiên (Network) $= \text{IP} \mathbin{\text{AND}} \text{mask}$; Địa chỉ cuối cùng (Broadcast) $= \text{IP} \mathbin{\text{OR}} (\text{NOT}\,\text{mask})$.

- `[ĐẠI DIỆN]` (id:`cf6baebe` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Theo công thức trích xuất khối CIDR bằng mặt nạ trong `MMT.pdf` (tr. 179), cho một địa chỉ `IP` và mặt nạ `mask` (32-bit), bộ công thức xác định **Tổng số địa chỉ ($N$)**, **Địa chỉ đầu tiên (Network)** và **Địa chỉ cuối cùng (Broadcast)** lần lượt là gì?
  - A. $N = \text{NOT}(\text{mask}) + 1$; $\text{Network} = \text{IP AND mask}$; $\text{Broadcast} = \text{IP OR }(\text{NOT mask})$. ✅
  - B. $N = \text{NOT}(\text{mask}) - 1$; $\text{Network} = \text{IP OR mask}$; $\text{Broadcast} = \text{IP AND }(\text{NOT mask})$.
  - C. $N = \text{mask} + 1$; $\text{Network} = \text{IP XOR mask}$; $\text{Broadcast} = \text{IP OR mask}$.
  - D. $N = \text{NOT}(\text{mask})$; $\text{Network} = \text{IP AND }(\text{NOT mask})$; $\text{Broadcast} = \text{IP OR mask}$.
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf tr. 179: đảo bit mask thu được phần host toàn bit 1, cộng 1 ra N; phép AND với mask xóa phần host về 0 ra Network; phép OR với NOT(mask) bật toàn bộ bit host lên 1 ra Broadcast. | Theo MMT.pdf tr. 179: đảo bit mask thu được phần host toàn bit 1, cộng 1 ra N; phép AND với mask xóa phần host về 0 ra Network; phép OR với NOT(mask) bật toàn bộ bit host lên 1 ra Broadcast.
  - `[MỞ RỘNG của cf6baebe]` (id:`f88d4d59` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p9`])
    **Câu hỏi:** Một máy có địa chỉ $192.168.10.77$ với mặt nạ $255.255.255.192$ ($/26$). Quản trị viên cần xác định khối CIDR chứa máy này để cấu hình định tuyến. Kết luận nào đúng về tổng số địa chỉ, địa chỉ mạng, địa chỉ broadcast và dải host dùng được?
    - A. $N = 62$ địa chỉ; Network $192.168.10.64$; Broadcast $192.168.10.127$; host dùng được $.65$–$.126$.
    - B. $N = 64$ địa chỉ; Network $192.168.10.64$; Broadcast $192.168.10.127$; host dùng được $.65$–$.126$. ✅
    - C. $N = 64$ địa chỉ; Network $192.168.10.0$; Broadcast $192.168.10.255$; host dùng được $.1$–$.254$.
    - D. $N = 64$ địa chỉ; Network $192.168.10.64$; Broadcast $192.168.10.128$; host dùng được $.65$–$.127$.
    - *Giải thích:* Đáp án đúng: Đúng vì $N=64$, Network là $.64$, Broadcast là $.127$ và host dùng được nằm giữa hai địa chỉ này.

### `[p10]` Nguyên lý cốt lõi — `mmt_ch3_t02__p10` (1 đại diện + 1 mở rộng)

**Cơ chế NAT / PAT (NAPT — MMT.pdf Ch.5):** Router biên dịch địa chỉ IP riêng (Private) nội bộ sang IP công cộng (Public) để truy cập Internet nhằm tiết kiệm IPv4. Với **PAT/NAPT** (dịch cả IP lẫn Port), nhiều máy nội bộ dùng chung **1 địa chỉ IP công cộng duy nhất** nhờ bảng ánh xạ cặp `(Private IP, Private Port)` $\leftrightarrow$ `(Public IP, Public Port)`.

- `[ĐẠI DIỆN]` (id:`55decfa4` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`])
  **Câu hỏi:** Kỹ thuật **PAT / NAPT (NAT Overload)** trên Router biên cho phép hàng chục máy tính dùng Private IP trong mạng LAN truy cập Internet đồng thời chỉ qua **một địa chỉ Public IP duy nhất** bằng cơ chế nào?
  - A. Gán tuần tự từng địa chỉ MAC của máy nội bộ vào trường Source IP của gói tin IPv4 khi ra ngoài Internet.
  - B. Duy trì bảng ánh xạ cặp `(Private IP, Private Port)` tương ứng với `(Public IP, Public Port)` duy nhất cho mỗi luồng kết nối. ✅
  - C. Chuyển đổi toàn bộ lưu lượng IPv4 nội bộ sang địa chỉ IPv6 128-bit trước khi gửi tới nhà cung cấp ISP.
  - D. Chỉ cho phép duy nhất một máy tính nội bộ truy cập Internet tại mỗi thời điểm, các máy khác phải chờ hết phiên.
  - *Giải thích:* Đáp án đúng: PAT/NAPT dịch đồng thời cả địa chỉ IP lẫn số hiệu cổng (Port). Khi gói phản hồi quay về Public IP, Router biên tra theo Public Port đích để trả về đúng (Private IP, Private Port). | PAT/NAPT dịch đồng thời cả địa chỉ IP lẫn số hiệu cổng (Port). Khi gói phản hồi quay về Public IP, Router biên tra theo Public Port đích để trả về đúng (Private IP, Private Port).
  - `[MỞ RỘNG của 55decfa4]` (id:`d0b95bf6` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p10`])
    **Câu hỏi:** Hai máy trong LAN là 192.168.1.10:50000 và 192.168.1.11:50000 cùng truy cập máy chủ 203.0.113.5:443 qua một địa chỉ Public IP duy nhất 198.51.100.2. Router PAT/NAPT phải xử lý thế nào để gói tin trả về đến đúng máy?
    - A. Giữ nguyên cổng nguồn 50000 cho cả hai kết nối và dựa vào địa chỉ MAC trong gói tin từ Internet để phân biệt máy nhận.
    - B. Ánh xạ một kết nối sang cổng Public khác và lưu bảng NAT để khôi phục đúng địa chỉ Private IP cùng cổng nguồn khi gói tin trả về. ✅
    - C. Gộp hai kết nối thành một phiên TCP chung rồi sao chép mọi gói tin trả về cho cả hai máy để mỗi máy tự lọc dữ liệu của mình.
    - D. Chặn kết nối thứ hai cho đến khi kết nối đầu tiên kết thúc vì một Public IP chỉ được gắn với một cổng nguồn duy nhất tại một thời điểm.
    - *Giải thích:* Đáp án đúng: Đúng vì cổng Public riêng cho mỗi luồng giúp router nhận diện và khôi phục đúng kết nối nội bộ.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch3_t02__p11` (0 đại diện + 0 mở rộng)

**Ghi chú theo MMT.pdf tr. 183:** Theo chuẩn IETF, có 3 dải Private (RFC 1918) và `169.254.0.0/16` là Link-Local/APIPA (RFC 3927); tuy nhiên trong **Giáo trình MMT.pdf**, cả 4 dải này được liệt kê chung vào nhóm các khối địa chỉ dành riêng không định tuyến ra Internet.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

---

## 4.3. CIDR, chia mạng con & VLSM

- **`topic_id`:** `mmt_ch3_t03` · **`topic` (tên chuẩn DB):** `CIDR, chia mạng con & VLSM` · **Blocks:** 10

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t03__f1` (33 đại diện + 56 mở rộng)

| Tiền tố | Octet cuối Mask | Bước nhảy (Block) | Tổng IP | Host khả dụng |
| --- | --- | --- | --- | --- |
| `/24` (`/16`) | `0` | `256` (1 ở octet kế) | 256 | 254 |
| `/25` (`/17`) | `128` | `128` | 128 | 126 |
| `/26` (`/18`) | `192` | `64` | 64 | 62 |
| `/27` (`/19`) | `224` | `32` | 32 | 30 |
| `/28` (`/20`) | `240` | `16` | 16 | 14 |
| `/29` (`/21`) | `248` | `8` | 8 | 6 |
| `/30` (`/22`) | `252` | `4` | 4 | 2 |

**Quy tắc tìm nhanh Network & Broadcast tại octet bị cắt:** Lấy giá trị octet chia cho `Block` lấy phần nguyên nhân lại với `Block` ra **Network**; cộng `Block - 1` ra **Broadcast**!

**Bảng chọn Subnet tối ưu cho phòng máy ($2^h - 2 \ge H$):** **5 máy** → $h=3$ (`/29`, 6 host) · **10 máy** → $h=4$ (`/28`, 14 host) · **100 máy** → $h=7$ (`/25`, 126 host) · **1000 máy** → $h=10$ (`/22`, 1022 host). Chia **3 mạng LAN** từ 1 mạng gốc → mượn $b=2$ bit ($2^2 = 4 \ge 3$).

**Nhị phân → thập lục phân:** $0000=0$, $0001=1$, $0010=2$, $0011=3$, $0100=4$, $0101=5$, $0110=6$, $0111=7$, $1000=8$, $1001=9$, $1010=\text{A}$, $1011=\text{B}$, $1100=\text{C}$, $1101=\text{D}$, $1110=\text{E}$, $1111=\text{F}$.

- `[ĐẠI DIỆN]` (id:`021e70c8` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Cần dùng mặt nạ mạng con nào để chia đều mạng **`172.16.64.0/18`** thành **16 mạng con**?
  - A. `255.255.252.0` (`/22`) ✅
  - B. `255.255.0.0` (`/16`)
  - C. `255.255.192.0` (`/18`)
  - D. `255.255.255.0` (`/24`)
  - *Giải thích:* Đáp án đúng: Đúng: Cần $16=2^4$ mạng con nên mượn $b=4$ bit, tiền tố mới là $18+4=/22$. Octet thứ ba có 6 bit 1, tức $11111100_2=252$, nên mặt nạ là 255.255.252.0.
  - `[MỞ RỘNG của 021e70c8]` (id:`4843bb75` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Cần dùng mặt nạ mạng con nào để chia đều mạng 192.168.10.0/24 thành 8 mạng con?
    - A. 255.255.255.192 (/26)
    - B. 255.255.255.240 (/28)
    - C. 255.255.255.224 (/27) ✅
    - D. 255.255.255.128 (/25)
    - *Giải thích:* Đáp án đúng: /27 mượn 3 bit, tạo đúng 2^3 = 8 mạng con.
  - `[MỞ RỘNG của 021e70c8]` (id:`eb399950` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Cần dùng mặt nạ mạng con nào để chia đều mạng 10.20.0.0/16 thành 32 mạng con?
    - A. 255.255.240.0 (/20)
    - B. 255.255.248.0 (/21) ✅
    - C. 255.255.252.0 (/22)
    - D. 255.255.224.0 (/19)
    - *Giải thích:* Đáp án đúng: /21 mượn 5 bit, tạo đúng 2^5 = 32 mạng con.
- `[ĐẠI DIỆN]` (id:`0fc0eec2` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
  **Câu hỏi:** Cho địa chỉ IPv4 192.168.12.140/26. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con chứa địa chỉ này lần lượt là gì?
  - A. 192.168.12.128 và 192.168.12.191. ✅
  - B. 192.168.12.0 và 192.168.12.255.
  - C. 192.168.12.128 và 192.168.12.255.
  - D. 192.168.12.64 và 192.168.12.127.
  - *Giải thích:* Đáp án đúng: Đúng: /26 có bước nhảy $2^{32-26}=64$ ở octet cuối, các mạng con bắt đầu tại .0, .64, .128, .192. Địa chỉ .140 thuộc khoảng .128 đến .191 nên Network là .128 và Broadcast là .191.
  - `[MỞ RỘNG của 0fc0eec2]` (id:`448cfc7d` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Cho địa chỉ IPv4 10.8.19.115/28. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con chứa địa chỉ này lần lượt là gì?
    - A. 10.8.19.96 và 10.8.19.111
    - B. 10.8.19.112 và 10.8.19.255
    - C. 10.8.19.128 và 10.8.19.143
    - D. 10.8.19.112 và 10.8.19.127 ✅
    - *Giải thích:* Đáp án đúng: Đúng: khối /28 chứa .115 bắt đầu tại .112 và kết thúc tại .127.
  - `[MỞ RỘNG của 0fc0eec2]` (id:`92494589` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p1`])
    **Câu hỏi:** Cho địa chỉ IPv4 172.16.45.200/27. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con chứa địa chỉ này lần lượt là gì?
    - A. 172.16.45.160 và 172.16.45.191
    - B. 172.16.45.192 và 172.16.45.223 ✅
    - C. 172.16.45.192 và 172.16.45.255
    - D. 172.16.45.224 và 172.16.45.255
    - *Giải thích:* Đáp án đúng: Đúng: khối /27 chứa .200 bắt đầu tại .192 và kết thúc tại .223.
- `[ĐẠI DIỆN]` (id:`147dc4a8` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Từ khối mạng `192.168.10.0/24`, người quản trị cần chia đều để phục vụ **3 mạng LAN** riêng biệt (mỗi LAN tối đa 60 host). Mặt nạ mới và số bit mượn hợp lý nhất là gì?
  - A. Mượn 2 bit → /26 (4 mạng con, mỗi mạng 62 host khả dụng). ✅
  - B. Mượn 1 bit → /25 (2 mạng con, mỗi mạng 126 host khả dụng).
  - C. Mượn 3 bit → /27 (8 mạng con, mỗi mạng 30 host khả dụng).
  - D. Mượn 4 bit → /28 (16 mạng con, mỗi mạng 14 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^b\ge 3$ nên chọn $b=2$, tạo 4 mạng con /26. Mỗi mạng còn $h=6$ bit host, cho $2^6-2=62\ge 60$ host khả dụng.
  - `[MỞ RỘNG của 147dc4a8]` (id:`5e9f6eec` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Từ khối mạng 172.31.5.0/24, người quản trị cần chia đều để phục vụ 6 mạng LAN riêng biệt, mỗi LAN tối đa 25 host. Mặt nạ mới và số bit mượn hợp lý nhất là gì?
    - A. Mượn 2 bit → /26 (4 mạng con, mỗi mạng 62 host khả dụng).
    - B. Mượn 4 bit → /28 (16 mạng con, mỗi mạng 14 host khả dụng).
    - C. Mượn 3 bit → /27 (8 mạng con, mỗi mạng 30 host khả dụng). ✅
    - D. Mượn 1 bit → /25 (2 mạng con, mỗi mạng 126 host khả dụng).
    - *Giải thích:* Đáp án đúng: Tạo 8 mạng con, mỗi mạng có 30 host khả dụng, thỏa cả hai yêu cầu.
- `[ĐẠI DIỆN]` (id:`15c5c5ec` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Mặt nạ nào cho mỗi mạng con tối đa đúng $62$ host khả dụng?
  - A. `/25` (`255.255.255.128`)
  - B. `/28` (`255.255.255.240`)
  - C. `/27` (`255.255.255.224`)
  - D. `/26` (`255.255.255.192`) ✅
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2=62$ nên $h=6$ bit host, suy ra tiền tố là $32-6=/26$, tương ứng mặt nạ 255.255.255.192.
  - `[MỞ RỘNG của 15c5c5ec]` (id:`afe79920` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Để mỗi mạng con có tối đa đúng $126$ host khả dụng, cần dùng mặt nạ nào?
    - A. /24 (255.255.255.0)
    - B. /25 (255.255.255.128) ✅
    - C. /26 (255.255.255.192)
    - D. /27 (255.255.255.224)
    - *Giải thích:* Đáp án đúng: /25 còn 7 bit host nên có $2^7-2=126$ host khả dụng, đúng yêu cầu.
- `[ĐẠI DIỆN]` (id:`1676a2ef` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Từ phép chia mạng `160.12.64.0/19` thành các mạng con `/22` (mặt nạ `255.255.252.0`), địa chỉ nào sau đây **KHÔNG PHẢI** là một địa chỉ mạng con hợp lệ được sinh ra?
  - A. `160.12.80.0/22`
  - B. `160.12.72.0/22`
  - C. `160.12.68.0/22`
  - D. `160.12.70.0/22` ✅
  - *Giải thích:* Đáp án đúng: Đúng: Bước nhảy ở octet thứ ba là $256-252=4$, các biên hợp lệ là $64, 68, 72, 76, 80, \ldots$; $70$ không chia hết cho $4$ nên .70.0 không phải địa chỉ mạng /22.
  - `[MỞ RỘNG của 1676a2ef]` (id:`2f147579` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một tổ chức sở hữu khối 172.20.32.0/20 và chia đều khối này thành các mạng con /23 (mặt nạ 255.255.254.0). Địa chỉ nào dưới đây không thể là địa chỉ đầu của một mạng con thu được?
    - A. 172.20.36.0/23
    - B. 172.20.41.0/23 ✅
    - C. 172.20.44.0/23
    - D. 172.20.40.0/23
    - *Giải thích:* Đáp án đúng: Không hợp lệ vì địa chỉ đầu /23 phải có octet thứ ba là số chẵn trong dải này.
  - `[MỞ RỘNG của 1676a2ef]` (id:`58542b60` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Khối địa chỉ 203.45.64.0/18 được phân hoạch thành các mạng con có cùng tiền tố /21 (mặt nạ 255.255.248.0). Trong các địa chỉ sau, địa chỉ nào không trùng với điểm bắt đầu của bất kỳ mạng con nào?
    - A. 203.45.72.0/21
    - B. 203.45.96.0/21
    - C. 203.45.120.0/21
    - D. 203.45.84.0/21 ✅
    - *Giải thích:* Đáp án đúng: Không hợp lệ vì 84 trừ 64 bằng 20, không chia hết cho bước 8.
- `[ĐẠI DIỆN]` (id:`1e39f295` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng `192.168.10.25/24` là gì?
  - A. Network `192.168.10.0`; Broadcast `192.168.10.127`; Host `.1`–`.126`.
  - B. Network `192.168.0.0`; Broadcast `192.168.255.255`; Host `.0.1`–`.255.254`.
  - C. Network `192.168.10.1`; Broadcast `192.168.10.254`; Host `.2`–`.253`.
  - D. Network `192.168.10.0`; Broadcast `192.168.10.255`; Host `.1`–`.254`. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Với /24, octet cuối là phần host nên Network là .0, Broadcast là .255 và các host khả dụng chạy từ .1 đến .254.
  - `[MỞ RỘNG của 1e39f295]` (id:`26d39293` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng 172.16.45.77/26 là gì?
    - A. Network 172.16.45.0 ; Broadcast 172.16.45.63 ; Host .1 – .62 .
    - B. Network 172.16.45.64 ; Broadcast 172.16.45.255 ; Host .65 – .254 .
    - C. Network 172.16.45.64 ; Broadcast 172.16.45.127 ; Host .65 – .126 . ✅
    - D. Network 172.16.45.65 ; Broadcast 172.16.45.126 ; Host .66 – .125 .
    - *Giải thích:* Đáp án đúng: Đúng: .77 thuộc khối .64–.127, loại địa chỉ đầu và cuối được .65–.126.
  - `[MỞ RỘNG của 1e39f295]` (id:`c89bcd02` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng 192.168.37.150/22 là gì?
    - A. Network 192.168.37.0 ; Broadcast 192.168.37.255 ; Host 192.168.37.1 – 192.168.37.254 .
    - B. Network 192.168.36.0 ; Broadcast 192.168.39.255 ; Host 192.168.36.1 – 192.168.39.254 . ✅
    - C. Network 192.168.36.0 ; Broadcast 192.168.36.255 ; Host 192.168.36.1 – 192.168.36.254 .
    - D. Network 192.168.32.0 ; Broadcast 192.168.39.255 ; Host 192.168.32.1 – 192.168.39.254 .
    - *Giải thích:* Đáp án đúng: Đúng: khối octet thứ ba là 36–39, loại địa chỉ đầu và cuối của toàn khối.
- `[ĐẠI DIỆN]` (id:`22e7227a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một tổ chức được cấp khối địa chỉ không phân lớp (CIDR) chứa địa chỉ `205.16.37.39/28`. Địa chỉ đầu tiên (Network), địa chỉ cuối cùng (Broadcast) và tổng số địa chỉ trong khối này lần lượt là bao nhiêu?
  - A. Đầu: `205.16.37.33`; Cuối: `205.16.37.46`; Tổng: $14$ địa chỉ
  - B. Đầu: `205.16.37.0`; Cuối: `205.16.37.255`; Tổng: $256$ địa chỉ
  - C. Đầu: `205.16.37.32`; Cuối: `205.16.37.63`; Tổng: $32$ địa chỉ
  - D. Đầu: `205.16.37.32`; Cuối: `205.16.37.47`; Tổng: $16$ địa chỉ ✅
  - *Giải thích:* Đáp án đúng: Đúng: /28 có $2^4=16$ địa chỉ và bước nhảy $16$; địa chỉ .39 thuộc khối .32–.47, nên Network là .32 và Broadcast là .47.
  - `[MỞ RỘNG của 22e7227a]` (id:`041b3589` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một ISP cấp cho khách hàng một khối CIDR chứa địa chỉ 172.20.135.210/26. Địa chỉ đầu tiên (Network), địa chỉ cuối cùng (Broadcast) và tổng số địa chỉ trong khối này lần lượt là bao nhiêu?
    - A. Đầu: 172.20.135.128 ; Cuối: 172.20.135.255 ; Tổng: $128$ địa chỉ
    - B. Đầu: 172.20.135.192 ; Cuối: 172.20.135.255 ; Tổng: $64$ địa chỉ ✅
    - C. Đầu: 172.20.135.193 ; Cuối: 172.20.135.254 ; Tổng: $62$ địa chỉ
    - D. Đầu: 172.20.135.192 ; Cuối: 172.20.135.223 ; Tổng: $32$ địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng: khối /26 có 64 địa chỉ, từ .192 đến .255.
  - `[MỞ RỘNG của 22e7227a]` (id:`9161bc8b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một tổ chức được cấp khối địa chỉ không phân lớp (CIDR) chứa địa chỉ 198.51.100.77/27. Địa chỉ đầu tiên (Network), địa chỉ cuối cùng (Broadcast) và tổng số địa chỉ trong khối này lần lượt là bao nhiêu?
    - A. Đầu: 198.51.100.65 ; Cuối: 198.51.100.94 ; Tổng: $30$ địa chỉ
    - B. Đầu: 198.51.100.64 ; Cuối: 198.51.100.127 ; Tổng: $64$ địa chỉ
    - C. Đầu: 198.51.100.64 ; Cuối: 198.51.100.95 ; Tổng: $32$ địa chỉ ✅
    - D. Đầu: 198.51.100.64 ; Cuối: 198.51.100.79 ; Tổng: $16$ địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng: khối /27 có 32 địa chỉ, từ .64 đến .95.
- `[ĐẠI DIỆN]` (id:`400bb77d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
  **Câu hỏi:** Nếu biểu diễn mặt nạ mạng ở dạng nhị phân có `28` bit `1` ở bên trái và `4` bit `0` ở bên phải (`11111111 11111111 11111111 11110000`), dạng thập lục phân (Hex) và thập phân có dấu chấm tương ứng là gì?
  - A. Hex: `0xFFFFFFF8`; Thập phân: `255.255.255.248`
  - B. Hex: `0xFFFFFFF0`; Thập phân: `255.255.255.240` ✅
  - C. Hex: `0xFFFFFF00`; Thập phân: `255.255.255.0`
  - D. Hex: `0xFFFFFFE0`; Thập phân: `255.255.255.224`
  - *Giải thích:* Đáp án đúng: Đúng: Ba octet đầu đều là $11111111_2=255=\text{FF}$, còn octet cuối $11110000_2=128+64+32+16=240=\text{F0}$, cho mặt nạ 255.255.255.240 hay 0xFFFFFFF0.
  - `[MỞ RỘNG của 400bb77d]` (id:`47756e4c` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p5`])
    **Câu hỏi:** Một mặt nạ mạng con có dạng nhị phân 11111111 11111111 11111111 11000000, tức 26 bit 1 ở bên trái và 6 bit 0 ở bên phải. Biểu diễn thập lục phân (Hex) và thập phân có dấu chấm tương ứng của mặt nạ này là gì?
    - A. Hex: 0xFFFFFFE0 ; Thập phân: 255.255.255.224
    - B. Hex: 0xFFFFFFC0 ; Thập phân: 255.255.255.192 ✅
    - C. Hex: 0xFFFFFF80 ; Thập phân: 255.255.255.128
    - D. Hex: 0xFFFFFFF8 ; Thập phân: 255.255.255.248
    - *Giải thích:* Đáp án đúng: Đúng, octet cuối 11000000 = 192 = 0xC0 nên mặt nạ là 255.255.255.192.
- `[ĐẠI DIỆN]` (id:`4945b43d` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Độ dài tiền tố `/26` tương ứng với mặt nạ mạng con (Subnet Mask) thập phân nào?
  - A. `255.255.255.224`
  - B. `255.255.255.128`
  - C. `255.255.255.192` ✅
  - D. `255.255.255.240`
  - *Giải thích:* Đáp án đúng: Đúng: Tiền tố /26 gồm 24 bit 1 ở ba octet đầu và thêm 2 bit 1 ở octet cuối; $11000000_2=128+64=192$, nên mặt nạ là 255.255.255.192.
  - `[MỞ RỘNG của 4945b43d]` (id:`517d288e` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một mạng con được cấp phát với tiền tố /28. Mặt nạ mạng con viết dưới dạng thập phân có dấu chấm tương ứng là gì?
    - A. 255.255.255.224
    - B. 255.255.255.240 ✅
    - C. 255.255.255.248
    - D. 255.255.255.192
    - *Giải thích:* Đáp án đúng: Đúng, octet cuối 11110000 có giá trị thập phân 240.
  - `[MỞ RỘNG của 4945b43d]` (id:`d0d6af0a` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Quản trị viên cấu hình một khối địa chỉ có độ dài tiền tố 20 bit. Giá trị subnet mask thập phân cần nhập là bao nhiêu?
    - A. 255.255.224.0
    - B. 255.255.248.0
    - C. 255.255.240.0 ✅
    - D. 255.255.252.0
    - *Giải thích:* Đáp án đúng: Đúng, octet thứ ba 11110000 có giá trị thập phân 240.
- `[ĐẠI DIỆN]` (id:`4bbb2a8a` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Để cấp địa chỉ IP khả dụng cho một phòng máy có đúng **10 máy tính** một cách tiết kiệm nhất, nên chọn số bit host và tiền tố nào?
  - A. 4 bit host (/28 — 14 host khả dụng). ✅
  - B. 3 bit host (/29 — 6 host khả dụng).
  - C. 5 bit host (/27 — 30 host khả dụng).
  - D. 6 bit host (/26 — 62 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Với $h=4$, số host khả dụng là $2^4-2=14\ge10$; đây là số bit host nhỏ nhất đáp ứng nhu cầu, tương ứng tiền tố $32-4=/28$.
  - `[MỞ RỘNG của 4bbb2a8a]` (id:`7e8fe97a` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một phòng thực hành cần cấp địa chỉ IP khả dụng cho đúng 25 máy tính theo cách tiết kiệm nhất. Nên chọn số bit host và độ dài tiền tố nào?
    - A. 4 bit host (/28 — 14 host khả dụng).
    - B. 6 bit host (/26 — 62 host khả dụng).
    - C. 5 bit host (/27 — 30 host khả dụng). ✅
    - D. 3 bit host (/29 — 6 host khả dụng).
    - *Giải thích:* Đáp án đúng: Đúng: $2^5-2=30\ge25$ và là lựa chọn nhỏ nhất thỏa mãn yêu cầu.
- `[ĐẠI DIỆN]` (id:`5b6eeb22` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Mạng con **`172.16.13.0/25`** có địa chỉ quảng bá (`Broadcast Address`) là bao nhiêu?
  - A. `172.16.13.128`
  - B. `172.16.13.127` ✅
  - C. `172.16.13.255`
  - D. `172.16.255.255`
  - *Giải thích:* Đáp án đúng: Đúng: /25 còn $h=7$ bit host, block là $2^7=128$; mạng bắt đầu tại .0 nên broadcast là $.0+128-1=.127$.
  - `[MỞ RỘNG của 5b6eeb22]` (id:`1f2ad71c` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Xét khối địa chỉ 10.20.30.128/26 được gán cho một phòng ban. Gói tin quảng bá trong khối này sẽ mang địa chỉ đích nào?
    - A. 10.20.30.127
    - B. 10.20.30.191 ✅
    - C. 10.20.30.192
    - D. 10.20.30.255
    - *Giải thích:* Đáp án đúng: Đúng: đây là địa chỉ cuối của khối 64 địa chỉ bắt đầu từ .128.
  - `[MỞ RỘNG của 5b6eeb22]` (id:`bd730730` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một mạng con được cấp dải 192.168.45.64/27. Địa chỉ cuối cùng trong dải này, dùng để gửi tới mọi máy trong mạng con, là địa chỉ nào?
    - A. 192.168.45.95 ✅
    - B. 192.168.45.96
    - C. 192.168.45.127
    - D. 192.168.45.63
    - *Giải thích:* Đáp án đúng: Đúng: đây là địa chỉ cuối của khối 32 địa chỉ bắt đầu từ .64.
- `[ĐẠI DIỆN]` (id:`61c02a4b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Một ISP được cấp khối `190.100.0.0/16` ($65\,536$ địa chỉ) và phân bổ hết cho: Nhóm 1 gồm 64 khách hàng × 256 địa chỉ (`/24`), Nhóm 2 gồm 128 khách hàng × 128 địa chỉ (`/25`), Nhóm 3 gồm 128 khách hàng × 64 địa chỉ (`/26`). Sau khi cấp xong cả 3 nhóm, ISP còn dư lại bao nhiêu địa chỉ?
  - A. $24\,576$ địa chỉ còn dư trong khối `/16` sau khi cấp ba nhóm. ✅
  - B. $40\,960$ địa chỉ còn dư trong khối `/16` sau khi cấp ba nhóm.
  - C. $16\,384$ địa chỉ còn dư trong khối `/16` sau khi cấp ba nhóm.
  - D. $0$ địa chỉ còn dư trong khối `/16` sau khi cấp ba nhóm.
  - *Giải thích:* Đáp án đúng: Đúng: Đã cấp $64\times256+128\times128+128\times64=40\,960$ địa chỉ, nên còn dư $65\,536-40\,960=24\,576$ địa chỉ.
  - `[MỞ RỘNG của 61c02a4b]` (id:`3ec76552` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một ISP được cấp khối 172.20.0.0/18 ($16\,384$ địa chỉ) và phân bổ cho: Nhóm 1 gồm 16 khách hàng × 256 địa chỉ (/24), Nhóm 2 gồm 32 khách hàng × 128 địa chỉ (/25), Nhóm 3 gồm 64 khách hàng × 64 địa chỉ (/26). Sau khi cấp xong cả 3 nhóm, ISP còn dư lại bao nhiêu địa chỉ?
    - A. $8\,192$ địa chỉ còn dư trong khối /18 sau khi cấp ba nhóm.
    - B. $4\,096$ địa chỉ còn dư trong khối /18 sau khi cấp ba nhóm. ✅
    - C. $12\,288$ địa chỉ còn dư trong khối /18 sau khi cấp ba nhóm.
    - D. $0$ địa chỉ còn dư trong khối /18 sau khi cấp ba nhóm.
    - *Giải thích:* Đáp án đúng: Đúng: $16\,384-(4\,096+4\,096+4\,096)=4\,096$ địa chỉ.
  - `[MỞ RỘNG của 61c02a4b]` (id:`5d8abdf5` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một ISP được cấp khối 145.0.0.0/15 ($131\,072$ địa chỉ) và phân bổ cho: Nhóm 1 gồm 128 khách hàng × 256 địa chỉ (/24), Nhóm 2 gồm 256 khách hàng × 128 địa chỉ (/25), Nhóm 3 gồm 256 khách hàng × 64 địa chỉ (/26). Sau khi cấp xong cả 3 nhóm, ISP còn dư lại bao nhiêu địa chỉ?
    - A. $32\,768$ địa chỉ còn dư trong khối /15 sau khi cấp ba nhóm.
    - B. $81\,920$ địa chỉ còn dư trong khối /15 sau khi cấp ba nhóm.
    - C. $49\,152$ địa chỉ còn dư trong khối /15 sau khi cấp ba nhóm. ✅
    - D. $65\,536$ địa chỉ còn dư trong khối /15 sau khi cấp ba nhóm.
    - *Giải thích:* Đáp án đúng: Đúng: $131\,072-(32\,768+32\,768+16\,384)=49\,152$ địa chỉ.
- `[ĐẠI DIỆN]` (id:`65cbf96b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một mạng con lớp C cần cấp phát địa chỉ IP cho tối thiểu **15 máy trạm (host)** sử dụng được. Để tiết kiệm địa chỉ nhất, nên chọn mặt nạ mạng con (`Subnet Mask`) nào?
  - A. `255.255.255.240` (`/28`)
  - B. `255.255.255.192` (`/26`)
  - C. `255.255.255.0` (`/24`)
  - D. `255.255.255.224` (`/27`) ✅
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2\ge15$ nên $h$ nhỏ nhất là $5$, cho $30$ host khả dụng và tiền tố $32-5=/27$, tức mask 255.255.255.224.
  - `[MỞ RỘNG của 65cbf96b]` (id:`c4f8bac6` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một mạng con cần cấp địa chỉ IP cho tối thiểu 60 máy trạm sử dụng được. Để tiết kiệm địa chỉ nhất, nên chọn mặt nạ mạng con (Subnet Mask) nào?
    - A. 255.255.255.224 (/27)
    - B. 255.255.255.128 (/25)
    - C. 255.255.255.192 (/26) ✅
    - D. 255.255.255.240 (/28)
    - *Giải thích:* Đáp án đúng: /26 có $2^6-2=62$ host khả dụng, vừa đủ 60 và tiết kiệm nhất.
- `[ĐẠI DIỆN]` (id:`7b6027d4` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Chia một mạng `/24` thành ít nhất $12$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt nạ nào?
  - A. Mượn $3$ bit, mặt nạ `/27` (`255.255.255.224`), được $8$ mạng con.
  - B. Mượn $5$ bit, mặt nạ `/29` (`255.255.255.248`), được $32$ mạng con.
  - C. Mượn $4$ bit, mặt nạ `/28` (`255.255.255.240`), được $16$ mạng con. ✅
  - D. Mượn $6$ bit, mặt nạ `/30` (`255.255.255.252`), được $64$ mạng con.
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^b\ge 12$ nên $b=4$ là nhỏ nhất, tạo $16$ mạng con và tiền tố mới là $/24+4=/28$, tương ứng 255.255.255.240.
  - `[MỞ RỘNG của 7b6027d4]` (id:`03685e6f` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Chia một mạng /20 thành ít nhất $100$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt nạ nào?
    - A. Mượn $6$ bit, mặt nạ /26 (255.255.255.192), được $64$ mạng con.
    - B. Mượn $8$ bit, mặt nạ /28 (255.255.255.240), được $256$ mạng con.
    - C. Mượn $7$ bit, mặt nạ /27 (255.255.255.224), được $128$ mạng con. ✅
    - D. Mượn $5$ bit, mặt nạ /25 (255.255.255.128), được $32$ mạng con.
    - *Giải thích:* Đáp án đúng: Đúng vì $2^7=128\ge 100$ và đây là số bit mượn nhỏ nhất.
  - `[MỞ RỘNG của 7b6027d4]` (id:`30fa8e40` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Chia một mạng /16 thành ít nhất $50$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt nạ nào?
    - A. Mượn $5$ bit, mặt nạ /21 (255.255.248.0), được $32$ mạng con.
    - B. Mượn $6$ bit, mặt nạ /22 (255.255.252.0), được $64$ mạng con. ✅
    - C. Mượn $7$ bit, mặt nạ /23 (255.255.254.0), được $128$ mạng con.
    - D. Mượn $4$ bit, mặt nạ /20 (255.255.240.0), được $16$ mạng con.
    - *Giải thích:* Đáp án đúng: Đúng vì $2^6=64\ge 50$ và đây là số bit mượn nhỏ nhất.
- `[ĐẠI DIỆN]` (id:`7d07d469` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Sử dụng mặt nạ `255.255.252.0` để chia mạng **`160.12.64.0/19`** thành các mạng con bằng nhau. Số mạng con thành lập được và số địa chỉ host tối đa trên mỗi mạng con lần lượt là bao nhiêu?
  - A. 8 mạng con; mỗi mạng con tối đa 1024 host
  - B. 4 mạng con; mỗi mạng con tối đa 2046 host
  - C. 16 mạng con; mỗi mạng con tối đa 510 host
  - D. 8 mạng con; mỗi mạng con tối đa 1022 host ✅
  - *Giải thích:* Đáp án đúng: Đúng: Mặt nạ 255.255.252.0 là /22 nên mượn $22-19=3$ bit, tạo $2^3=8$ mạng con; còn $h=10$ bit host nên có $2^{10}-2=1022$ host khả dụng.
  - `[MỞ RỘNG của 7d07d469]` (id:`15b54e3f` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Sử dụng mặt nạ 255.255.240.0 để chia mạng 172.20.0.0/16 thành các mạng con bằng nhau. Số mạng con thành lập được và số địa chỉ host tối đa trên mỗi mạng con lần lượt là bao nhiêu?
    - A. 8 mạng con; mỗi mạng con tối đa 8190 host
    - B. 16 mạng con; mỗi mạng con tối đa 4094 host ✅
    - C. 16 mạng con; mỗi mạng con tối đa 4096 host
    - D. 32 mạng con; mỗi mạng con tối đa 2046 host
    - *Giải thích:* Đáp án đúng: Đúng vì mượn 4 bit tạo 16 mạng con và còn 12 bit host cho 4094 host.
  - `[MỞ RỘNG của 7d07d469]` (id:`a670b739` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Sử dụng mặt nạ 255.255.255.192 để chia mạng 203.0.113.0/24 thành các mạng con bằng nhau. Số mạng con thành lập được và số địa chỉ host tối đa trên mỗi mạng con lần lượt là bao nhiêu?
    - A. 2 mạng con; mỗi mạng con tối đa 126 host
    - B. 8 mạng con; mỗi mạng con tối đa 30 host
    - C. 4 mạng con; mỗi mạng con tối đa 64 host
    - D. 4 mạng con; mỗi mạng con tối đa 62 host ✅
    - *Giải thích:* Đáp án đúng: Đúng vì mượn 2 bit tạo 4 mạng con và còn 6 bit host cho 62 host.
- `[ĐẠI DIỆN]` (id:`7ec26e0d` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Mạng con chứa địa chỉ `192.168.192.10/29` có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host khả dụng)?
  - A. $6$ địa chỉ IP ✅
  - B. $14$ địa chỉ IP
  - C. $8$ địa chỉ IP
  - D. $30$ địa chỉ IP
  - *Giải thích:* Đáp án đúng: Đúng: Tiền tố /29 để lại $h=32-29=3$ bit host, nên số host khả dụng là $2^3-2=6$, sau khi trừ địa chỉ mạng và broadcast.
  - `[MỞ RỘNG của 7ec26e0d]` (id:`55197d68` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Mạng con chứa địa chỉ 10.45.128.200/26 có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host khả dụng)?
    - A. $30$ địa chỉ IP
    - B. $62$ địa chỉ IP ✅
    - C. $64$ địa chỉ IP
    - D. $126$ địa chỉ IP
    - *Giải thích:* Đáp án đúng: Đúng: $2^{32-26}-2=2^6-2=62$ địa chỉ Host khả dụng.
  - `[MỞ RỘNG của 7ec26e0d]` (id:`8d2c98f6` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Mạng con chứa địa chỉ 172.16.80.37/27 có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host khả dụng)?
    - A. $14$ địa chỉ IP
    - B. $32$ địa chỉ IP
    - C. $30$ địa chỉ IP ✅
    - D. $62$ địa chỉ IP
    - *Giải thích:* Đáp án đúng: Đúng: $2^{32-27}-2=2^5-2=30$ địa chỉ Host khả dụng.
- `[ĐẠI DIỆN]` (id:`7fce073b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Địa chỉ mạng con (**Network Address**) chứa địa chỉ `172.16.55.255/20` là địa chỉ nào?
  - A. `172.16.55.128`
  - B. `172.16.55.0`
  - C. `172.16.48.0` ✅
  - D. `172.16.32.0`
  - *Giải thích:* Đáp án đúng: Đúng: /20 có mặt nạ 255.255.240.0 và bước nhảy $16$ ở octet thứ ba; bội của $16$ lớn nhất không vượt quá $55$ là $48$, nên địa chỉ mạng là 172.16.48.0.
  - `[MỞ RỘNG của 7fce073b]` (id:`38bbecc8` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Địa chỉ mạng con (Network Address) chứa địa chỉ 10.45.173.200/18 là địa chỉ nào?
    - A. 10.45.64.0
    - B. 10.45.173.0
    - C. 10.45.128.0 ✅
    - D. 10.45.192.0
    - *Giải thích:* Đáp án đúng: Đúng: 173 AND 192 = 128, các bit host còn lại đều bằng 0.
  - `[MỞ RỘNG của 7fce073b]` (id:`b568e974` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Địa chỉ mạng con (Network Address) chứa địa chỉ 172.31.99.250/23 là địa chỉ nào?
    - A. 172.31.96.0
    - B. 172.31.98.0 ✅
    - C. 172.31.99.0
    - D. 172.31.100.0
    - *Giải thích:* Đáp án đúng: Đúng: 99 AND 254 = 98, octet cuối của địa chỉ mạng bằng 0.
- `[ĐẠI DIỆN]` (id:`8b0fb241` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Cho địa chỉ `172.16.8.130/20`. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
  - A. Broadcast: `172.16.15.255`; Dải Host: `172.16.0.1` – `172.16.15.254` ✅
  - B. Broadcast: `172.16.255.255`; Dải Host: `172.16.0.1` – `172.16.255.254`
  - C. Broadcast: `172.16.15.255`; Dải Host: `172.16.8.1` – `172.16.15.254`
  - D. Broadcast: `172.16.8.255`; Dải Host: `172.16.8.1` – `172.16.8.254`
  - *Giải thích:* Đáp án đúng: Đúng: /20 cắt ở octet 3 với block $16$, octet $8$ thuộc dải $0$–$15$ nên Network là 172.16.0.0 và Broadcast là 172.16.15.255. Host hợp lệ nằm giữa hai địa chỉ này: 172.16.0.1 – 172.16.15.254.
  - `[MỞ RỘNG của 8b0fb241]` (id:`58b62ae2` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Cho địa chỉ 10.45.200.77/18. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
    - A. Broadcast: 10.45.200.255 ; Dải Host: 10.45.200.1 – 10.45.200.254
    - B. Broadcast: 10.45.255.255 ; Dải Host: 10.45.200.1 – 10.45.255.254
    - C. Broadcast: 10.45.255.255 ; Dải Host: 10.45.192.1 – 10.45.255.254 ✅
    - D. Broadcast: 10.45.255.255 ; Dải Host: 10.45.0.1 – 10.45.255.254
    - *Giải thích:* Đáp án đúng: Đúng vì mạng là 10.45.192.0/18, Broadcast đặt toàn bộ 14 bit host bằng 1.
  - `[MỞ RỘNG của 8b0fb241]` (id:`7ba071ac` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Cho địa chỉ 172.31.145.200/22. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
    - A. Broadcast: 172.31.145.255 ; Dải Host: 172.31.145.1 – 172.31.145.254
    - B. Broadcast: 172.31.147.255 ; Dải Host: 172.31.144.1 – 172.31.147.254 ✅
    - C. Broadcast: 172.31.151.255 ; Dải Host: 172.31.144.1 – 172.31.151.254
    - D. Broadcast: 172.31.147.255 ; Dải Host: 172.31.145.1 – 172.31.147.254
    - *Giải thích:* Đáp án đúng: Đúng vì mạng là 172.31.144.0/22, Broadcast đặt toàn bộ 10 bit host bằng 1.
- `[ĐẠI DIỆN]` (id:`8cc28263` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một phòng thực hành có **100 máy tính**. Tiền tố Subnet và mặt nạ mạng con tối ưu nhất để cấp đủ IP khả dụng là gì?
  - A. /25 (255.255.255.128 — 126 host khả dụng). ✅
  - B. /26 (255.255.255.192 — 62 host khả dụng).
  - C. /24 (255.255.255.0 — 254 host khả dụng).
  - D. /27 (255.255.255.224 — 30 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2 \ge 100$, giá trị nhỏ nhất thỏa mãn là $h=7$ với $2^7-2=126$ host. Tiền tố tương ứng là $32-7=/25$, mặt nạ 255.255.255.128.
  - `[MỞ RỘNG của 8cc28263]` (id:`384cc82c` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một xưởng thực hành cần cấp địa chỉ IP cho 45 thiết bị đầu cuối trong cùng một mạng con. Tiền tố và mặt nạ mạng con nào là tối ưu nhất, vừa đủ số địa chỉ host khả dụng mà không lãng phí quá mức?
    - A. /27 (255.255.255.224 — 30 host khả dụng).
    - B. /24 (255.255.255.0 — 254 host khả dụng).
    - C. /26 (255.255.255.192 — 62 host khả dụng). ✅
    - D. /25 (255.255.255.128 — 126 host khả dụng).
    - *Giải thích:* Đáp án đúng: /26 có 62 host khả dụng, là khối nhỏ nhất đủ cho 45 thiết bị.
- `[ĐẠI DIỆN]` (id:`90be111d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Địa chỉ IP nào sau đây nằm **cùng mạng con** với máy có IP `200.200.200.200` và mặt nạ `255.255.255.240`?
  - A. `200.200.200.223`
  - B. `200.200.200.191`
  - C. `200.200.200.196` ✅
  - D. `200.200.200.177`
  - *Giải thích:* Đáp án đúng: Đúng: /28 có block $16$ nên .200 thuộc mạng con .192/28, dải .192–.207. Địa chỉ .196 nằm trong dải này và là host hợp lệ.
  - `[MỞ RỘNG của 90be111d]` (id:`1e137214` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Địa chỉ IP nào sau đây nằm cùng mạng con với máy có IP 172.16.45.78 và mặt nạ 255.255.255.224?
    - A. 172.16.45.62
    - B. 172.16.45.97
    - C. 172.16.45.90 ✅
    - D. 172.16.45.130
    - *Giải thích:* Đáp án đúng: 172.16.45.90 nằm trong dải 172.16.45.64–172.16.45.95, cùng mạng con.
  - `[MỞ RỘNG của 90be111d]` (id:`97c528aa` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Địa chỉ IP nào sau đây nằm cùng mạng con với máy có IP 10.20.130.200 và mặt nạ 255.255.255.192?
    - A. 10.20.130.210 ✅
    - B. 10.20.130.190
    - C. 10.20.130.126
    - D. 10.20.130.65
    - *Giải thích:* Đáp án đúng: 10.20.130.210 nằm trong dải 10.20.130.192–10.20.130.255, cùng mạng con.
- `[ĐẠI DIỆN]` (id:`918cc062` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một cơ quan cần cấp phát địa chỉ IPv4 liên tục cho **1000 máy tính** trong cùng một mạng con. Tiền tố Subnet nào tối ưu nhất?
  - A. /22 (10 bit host — 1022 host khả dụng). ✅
  - B. /23 (9 bit host — 510 host khả dụng).
  - C. /21 (11 bit host — 2046 host khả dụng).
  - D. /24 (8 bit host — 254 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2 \ge 1000$, giá trị nhỏ nhất thỏa mãn là $h=10$ với $2^{10}-2=1022$ host. Tiền tố là $32-10=/22$.
  - `[MỞ RỘNG của 918cc062]` (id:`f6784537` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một cơ quan cần cấp phát địa chỉ IPv4 liên tục cho 3500 máy tính trong cùng một mạng con. Tiền tố Subnet nào tối ưu nhất, tức là đủ địa chỉ cho máy tính và lãng phí ít nhất?
    - A. /19 (13 bit host — 8190 host khả dụng).
    - B. /21 (11 bit host — 2046 host khả dụng).
    - C. /20 (12 bit host — 4094 host khả dụng). ✅
    - D. /22 (10 bit host — 1022 host khả dụng).
    - *Giải thích:* Đáp án đúng: 12 bit host cho 4094 host khả dụng, đủ dùng và lãng phí ít nhất.
- `[ĐẠI DIỆN]` (id:`93cae690` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một mạng lớp A mặc định (`/8`) nếu **mượn thêm 22 bit** từ phần Host để chia mạng con (Subnet) thì mặt nạ mạng con (`Subnet Mask`) mới sẽ là giá trị nào?
  - A. `255.255.252.252`
  - B. `255.255.254.0`
  - C. `255.255.255.252` ✅
  - D. `255.255.255.240`
  - *Giải thích:* Đáp án đúng: Đúng: Tiền tố mới là $8+22=/30$, còn $2$ bit host nên octet cuối là $11111100_2=252$, cho mặt nạ 255.255.255.252.
  - `[MỞ RỘNG của 93cae690]` (id:`0d819a64` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một khối địa chỉ có tiền tố /12 nếu mượn thêm 11 bit từ phần Host để chia mạng con (Subnet) thì mặt nạ mạng con (Subnet Mask) mới sẽ là giá trị nào?
    - A. 255.255.254.0 ✅
    - B. 255.255.252.0
    - C. 255.255.255.0
    - D. 255.255.255.128
    - *Giải thích:* Đáp án đúng: Đúng: /12 mượn thêm 11 bit thành /23, octet thứ ba 11111110 = 254.
- `[ĐẠI DIỆN]` (id:`9de2fea6` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Một phòng máy nhỏ có đúng **5 máy tính** cần cấp địa chỉ IP khả dụng. Tiền tố Subnet tối ưu nhất (tiết kiệm IP nhất) là bao nhiêu?
  - A. /29 (3 bit host, 6 host khả dụng). ✅
  - B. /30 (2 bit host, 2 host khả dụng).
  - C. /28 (4 bit host, 14 host khả dụng).
  - D. /27 (5 bit host, 30 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2 \ge 5$; với $h=3$ ta có $2^3-2=6$ host khả dụng và tiền tố $32-3=/29$.
  - `[MỞ RỘNG của 9de2fea6]` (id:`a0b3f123` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Một chi nhánh có 11 thiết bị đầu cuối cần địa chỉ host khả dụng. Tiền tố mạng con dài nhất vẫn đáp ứng đủ yêu cầu này là bao nhiêu?
    - A. /29 (3 bit host, 6 host khả dụng)
    - B. /27 (5 bit host, 30 host khả dụng)
    - C. /28 (4 bit host, 14 host khả dụng) ✅
    - D. /30 (2 bit host, 2 host khả dụng)
    - *Giải thích:* Đáp án đúng: Có 14 host khả dụng, vừa đủ và tiết kiệm nhất.
- `[ĐẠI DIỆN]` (id:`b981ebee` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
  **Câu hỏi:** Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con **`204.16.156.32/27`**?
  - A. `14` địa chỉ
  - B. `30` địa chỉ ✅
  - C. `27` địa chỉ
  - D. `32` địa chỉ
  - *Giải thích:* Đáp án đúng: Đúng: Mạng /27 còn $h=32-27=5$ bit host nên có $2^5-2=30$ địa chỉ gán được, sau khi trừ địa chỉ mạng và broadcast.
  - `[MỞ RỘNG của b981ebee]` (id:`6ed1c60a` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con 198.51.100.128/25?
    - A. 62 địa chỉ
    - B. 128 địa chỉ
    - C. 126 địa chỉ ✅
    - D. 254 địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng: 2^(32−25) − 2 = 128 − 2 = 126 địa chỉ khả dụng.
  - `[MỞ RỘNG của b981ebee]` (id:`fd1da63c` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`f1`, `t1`])
    **Câu hỏi:** Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con 172.16.84.128/26?
    - A. 30 địa chỉ
    - B. 62 địa chỉ ✅
    - C. 64 địa chỉ
    - D. 126 địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng: 2^(32−26) − 2 = 64 − 2 = 62 địa chỉ khả dụng.
- `[ĐẠI DIỆN]` (id:`b9fb58d1` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Chia VLSM `10.0.0.0/24` theo thứ tự giảm dần cho ba phòng cần lần lượt $125$, $60$ và $12$ địa chỉ tính cả địa chỉ mạng/broadcast. Mạng phòng A và broadcast phòng C là gì?
  - A. Phòng A: `10.0.0.0/26`; phòng C broadcast: `10.0.0.223` (khối `/27`).
  - B. Phòng A: `10.0.0.0/25`; phòng C broadcast: `10.0.0.207` (khối `/28`). ✅
  - C. Phòng A: `10.0.0.0/25`; phòng C broadcast: `10.0.0.255` (khối `/28`).
  - D. Phòng A: `10.0.0.128/25`; phòng C broadcast: `10.0.0.207` (khối `/28`).
  - *Giải thích:* Đáp án đúng: Đúng: A dùng /25 từ .0 đến .127, B dùng /26 từ .128 đến .191, C dùng /28 từ .192 đến .207 nên broadcast của C là 10.0.0.207.
  - `[MỞ RỘNG của b9fb58d1]` (id:`1f592454` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 192.168.40.0/23 theo thứ tự giảm dần cho ba phòng cần lần lượt 240, 100 và 40 địa chỉ tính cả địa chỉ mạng/broadcast. Mạng phòng A và broadcast phòng C là gì?
    - A. Phòng A: 192.168.40.0/24; phòng C broadcast: 192.168.41.255 (khối /26).
    - B. Phòng A: 192.168.40.0/25; phòng C broadcast: 192.168.41.191 (khối /26).
    - C. Phòng A: 192.168.40.0/24; phòng C broadcast: 192.168.41.191 (khối /26). ✅
    - D. Phòng A: 192.168.41.0/24; phòng C broadcast: 192.168.40.191 (khối /26).
    - *Giải thích:* Đáp án đúng: Đúng: A dùng /24, B dùng /25 và C dùng /26, được cấp phát liên tiếp từ lớn đến nhỏ.
  - `[MỞ RỘNG của b9fb58d1]` (id:`9ac54d14` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 172.16.8.0/24 theo thứ tự giảm dần cho ba phòng cần lần lượt 110, 55 và 25 địa chỉ tính cả địa chỉ mạng/broadcast. Mạng phòng A và broadcast phòng C là gì?
    - A. Phòng A: 172.16.8.0/25; phòng C broadcast: 172.16.8.255 (khối /27).
    - B. Phòng A: 172.16.8.0/25; phòng C broadcast: 172.16.8.223 (khối /27). ✅
    - C. Phòng A: 172.16.8.0/26; phòng C broadcast: 172.16.8.223 (khối /27).
    - D. Phòng A: 172.16.8.128/25; phòng C broadcast: 172.16.8.223 (khối /27).
    - *Giải thích:* Đáp án đúng: Đúng: A dùng /25, B dùng /26 và C dùng /27, được cấp phát liên tiếp từ lớn đến nhỏ.
- `[ĐẠI DIỆN]` (id:`ba046418` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** Địa chỉ quảng bá (**Broadcast Address**) của mạng con `192.168.25.128/28` là địa chỉ nào sau đây?
  - A. `192.168.25.141`
  - B. `192.168.25.144`
  - C. `192.168.25.255`
  - D. `192.168.25.143` ✅
  - *Giải thích:* Đáp án đúng: Đúng: /28 có $h=4$ bit host, block $2^4=16$; khối bắt đầu .128 kết thúc tại $.128+16-1=.143$.
  - `[MỞ RỘNG của ba046418]` (id:`584e01a9` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Địa chỉ quảng bá (Broadcast Address) của mạng con 10.20.30.128/26 là địa chỉ nào sau đây?
    - A. 10.20.30.192
    - B. 10.20.30.191 ✅
    - C. 10.20.30.190
    - D. 10.20.30.255
    - *Giải thích:* Đáp án đúng: Đúng: 128 + 64 - 1 = 191, toàn bộ bit host đều bằng 1.
  - `[MỞ RỘNG của ba046418]` (id:`6feb8343` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Địa chỉ quảng bá (Broadcast Address) của mạng con 172.16.40.64/27 là địa chỉ nào sau đây?
    - A. 172.16.40.94
    - B. 172.16.40.96
    - C. 172.16.40.255
    - D. 172.16.40.95 ✅
    - *Giải thích:* Đáp án đúng: Đúng: 64 + 32 - 1 = 95, toàn bộ bit host đều bằng 1.
- `[ĐẠI DIỆN]` (id:`c05600f9` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Cho hai địa chỉ IP: $A = \text{192.168.10.75/26}$ và $B = \text{192.168.10.120/26}$. Hai máy có địa chỉ này có nằm trong CÙNG một mạng con (Subnet) hay không?
  - A. Có: cả hai thuộc `192.168.10.64/26`, dải `.64`–`.127`. ✅
  - B. Không: `.75` thuộc `.64/26`, còn `.120` thuộc `.96/26`.
  - C. Không: phải dùng mặt nạ lớp C `/24` nên hai máy thuộc hai mạng khác nhau.
  - D. Không kết luận được nếu chưa biết địa chỉ MAC và gateway của hai máy trạm.
  - *Giải thích:* Đáp án đúng: Đúng: /26 có block $64$ ở octet cuối; cả .75 và .120 đều thuộc khối .64–.127 nên cùng mạng 192.168.10.64/26.
  - `[MỞ RỘNG của c05600f9]` (id:`2d0f2ff3` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Cho hai địa chỉ IP: $A = 198.51.100.150/28$ và $B = 198.51.100.158/28$. Hai máy có địa chỉ này có nằm trong CÙNG một mạng con (Subnet) hay không?
    - A. Không: .150 thuộc .144/28, còn .158 thuộc .160/28, hai mạng con khác nhau.
    - B. Không kết luận được nếu chưa biết địa chỉ MAC và gateway của hai máy trạm.
    - C. Có: cả hai thuộc 198.51.100.144/28, dải địa chỉ .144 đến .159. ✅
    - D. Có: cả hai thuộc 198.51.100.128/28, dải địa chỉ .128 đến .159.
    - *Giải thích:* Đáp án đúng: Đúng: cả hai địa chỉ cùng thuộc khối .144/28 có dải .144–.159.
  - `[MỞ RỘNG của c05600f9]` (id:`78720ce3` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Cho hai địa chỉ IP: $A = 172.16.5.140/27$ và $B = 172.16.5.165/27$. Hai máy có địa chỉ này có nằm trong CÙNG một mạng con (Subnet) hay không?
    - A. Có: cả hai thuộc 172.16.5.128/27, dải địa chỉ .128 đến .159.
    - B. Không: .140 thuộc .128/27, còn .165 thuộc .160/27, hai mạng con khác nhau. ✅
    - C. Không: phải dùng mặt nạ mặc định /16 nên hai máy thuộc hai mạng khác nhau.
    - D. Không kết luận được nếu chưa biết địa chỉ MAC và gateway của hai máy trạm.
    - *Giải thích:* Đáp án đúng: Đúng: hai địa chỉ mạng .128/27 và .160/27 khác nhau.
- `[ĐẠI DIỆN]` (id:`cf493cae` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Hai địa chỉ nào nằm cùng một mạng con khi cả hai đều dùng tiền tố `/20`?
  - A. `172.16.100.1/20` và `172.16.120.1/20` (cùng mạng `172.16.96.0/20`).
  - B. `172.16.110.1/20` và `172.16.130.1/20` (cùng mạng `172.16.96.0/20`).
  - C. `172.16.100.1/20` và `172.16.110.1/20` (cùng mạng `172.16.96.0/20`). ✅
  - D. `172.16.120.1/20` và `172.16.130.1/20` (cùng mạng `172.16.112.0/20`).
  - *Giải thích:* Đáp án đúng: Đúng: Cả .100 và .110 đều nằm trong khối octet thứ ba .96–.111, tức cùng mạng 172.16.96.0/20.
  - `[MỞ RỘNG của cf493cae]` (id:`45dde898` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Khi dùng tiền tố /22, cặp địa chỉ IP nào sau đây thuộc cùng một mạng con?
    - A. 10.45.42.7/22 và 10.45.45.9/22
    - B. 10.45.50.3/22 và 10.45.53.250/22
    - C. 10.45.37.10/22 và 10.45.39.200/22 ✅
    - D. 10.45.60.15/22 và 10.45.64.15/22
    - *Giải thích:* Đáp án đúng: 37 và 39 cùng thuộc dải 36–39 của mạng 10.45.36.0/22.
  - `[MỞ RỘNG của cf493cae]` (id:`561561aa` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Hai máy dùng tiền tố /26. Cặp địa chỉ IP nào nằm trong cùng một mạng con?
    - A. 172.31.8.70/26 và 172.31.8.130/26
    - B. 172.31.8.140/26 và 172.31.8.190/26 ✅
    - C. 172.31.8.60/26 và 172.31.8.70/26
    - D. 172.31.8.190/26 và 172.31.8.200/26
    - *Giải thích:* Đáp án đúng: 140 và 190 cùng thuộc khối 128–191 của mạng 172.31.8.128/26.
- `[ĐẠI DIỆN]` (id:`ecf335a2` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Chia VLSM `200.10.20.0/24` theo thứ tự giảm dần cho ba nhóm cần 110, 40 và 15 máy chủ khả dụng. Nhóm 15 máy nhận khối nào?
  - A. `200.10.20.224/27` (`.224`–`.255`, tối đa 30 máy chủ).
  - B. `200.10.20.192/27` (`.192`–`.223`, tối đa 30 máy chủ). ✅
  - C. `200.10.20.128/27` (`.128`–`.159`, tối đa 30 máy chủ).
  - D. `200.10.20.192/28` (`.192`–`.207`, tối đa 14 máy chủ).
  - *Giải thích:* Đáp án đúng: Đúng: Nhóm 110 máy nhận /25 tại .0–.127, nhóm 40 máy nhận /26 tại .128–.191, nên nhóm 15 máy nhận /27 tiếp theo tại .192–.223.
  - `[MỞ RỘNG của ecf335a2]` (id:`d4192c9e` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 192.168.100.0/24 theo thứ tự giảm dần cho bốn nhóm cần 60, 25, 10 và 5 máy chủ khả dụng. Nhóm 10 máy nhận khối nào?
    - A. 192.168.100.80/28 (.80 – .95, tối đa 14 máy chủ).
    - B. 192.168.100.112/28 (.112 – .127, tối đa 14 máy chủ).
    - C. 192.168.100.96/29 (.96 – .103, tối đa chỉ 6 máy chủ).
    - D. 192.168.100.96/28 (.96 – .111, tối đa 14 máy chủ). ✅
    - *Giải thích:* Đáp án đúng: Đúng: /28 có 16 địa chỉ, đủ cho 10 máy chủ và bắt đầu tại địa chỉ trống đầu tiên .96.
  - `[MỞ RỘNG của ecf335a2]` (id:`dc9c97e7` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 172.16.50.0/24 theo thứ tự giảm dần cho ba nhóm cần 90, 50 và 12 máy chủ khả dụng. Nhóm 12 máy nhận khối nào?
    - A. 172.16.50.208/28 (.208 – .223, tối đa 14 máy chủ).
    - B. 172.16.50.192/28 (.192 – .207, tối đa 14 máy chủ). ✅
    - C. 172.16.50.128/28 (.128 – .143, tối đa 14 máy chủ).
    - D. 172.16.50.192/29 (.192 – .199, tối đa chỉ 6 máy chủ).
    - *Giải thích:* Đáp án đúng: Đúng: /28 có 16 địa chỉ, đủ cho 12 máy chủ và bắt đầu tại địa chỉ trống đầu tiên .192.
- `[ĐẠI DIỆN]` (id:`ee8dfca2` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một mạng có mặt nạ `/27` (`255.255.255.224`). Nếu thực hiện chia một mạng Lớp C `/24` đều nhau theo mặt nạ `/27`, ta thu được bao nhiêu mạng con và mỗi mạng con gán được tối đa bao nhiêu Host khả dụng?
  - A. $16$ mạng con; mỗi mạng con có $14$ host khả dụng theo mặt nạ `/28`.
  - B. $8$ mạng con; mỗi mạng con có $30$ host khả dụng theo mặt nạ `/27`. ✅
  - C. $8$ mạng con; mỗi mạng con có $32$ host khả dụng theo mặt nạ `/27`.
  - D. $4$ mạng con; mỗi mạng con có $62$ host khả dụng theo mặt nạ `/26`.
  - *Giải thích:* Đáp án đúng: Đúng: Từ /24 lên /27 phải mượn $b=3$ bit nên tạo được $2^3=8$ mạng con; mỗi mạng còn $h=5$ bit host nên có $2^5-2=30$ host khả dụng.
  - `[MỞ RỘNG của ee8dfca2]` (id:`f6efaff7` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một khối địa chỉ IPv4 có tiền tố /22 được chia đều thành các mạng con có tiền tố /26 (255.255.255.192). Ta thu được bao nhiêu mạng con và mỗi mạng con gán được tối đa bao nhiêu host khả dụng?
    - A. $8$ mạng con; mỗi mạng con có $62$ host khả dụng theo mặt nạ /26.
    - B. $16$ mạng con; mỗi mạng con có $62$ host khả dụng theo mặt nạ /26. ✅
    - C. $16$ mạng con; mỗi mạng con có $64$ host khả dụng theo mặt nạ /26.
    - D. $32$ mạng con; mỗi mạng con có $30$ host khả dụng theo mặt nạ /26.
    - *Giải thích:* Đáp án đúng: Đúng: $2^{26-22}=16$ mạng con và $2^{32-26}-2=62$ host khả dụng.
- `[ĐẠI DIỆN]` (id:`f8ac808a` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Chia VLSM `14.24.74.0/24` theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $120$, $60$ và $10$ địa chỉ tính cả địa chỉ mạng/broadcast. Mạng con thứ ba và số địa chỉ còn dư là gì?
  - A. `14.24.74.128/28` (`.128`–`.143`), còn dư $112$ địa chỉ.
  - B. `14.24.74.192/28` (`.192`–`.207`), còn dư $48$ địa chỉ. ✅
  - C. `14.24.74.192/27` (`.192`–`.223`), còn dư $32$ địa chỉ.
  - D. `14.24.74.176/28` (`.176`–`.191`), còn dư $64$ địa chỉ.
  - *Giải thích:* Đáp án đúng: Đúng: Các khối tối thiểu lần lượt là $128$ địa chỉ /25 (.0–.127), $64$ địa chỉ /26 (.128–.191) và $16$ địa chỉ /28 (.192–.207), còn dư $256-208=48$ địa chỉ.
  - `[MỞ RỘNG của f8ac808a]` (id:`98580521` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 192.168.50.0/24 theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $100$, $50$ và $20$ địa chỉ tính cả địa chỉ mạng/broadcast. Mạng con thứ ba và số địa chỉ còn dư là gì?
    - A. 192.168.50.192/28 (.192 – .207), còn dư $48$ địa chỉ.
    - B. 192.168.50.224/27 (.224 – .255), còn dư $0$ địa chỉ.
    - C. 192.168.50.160/27 (.160 – .191), còn dư $64$ địa chỉ.
    - D. 192.168.50.192/27 (.192 – .223), còn dư $32$ địa chỉ. ✅
    - *Giải thích:* Đáp án đúng: Đúng: /27 cấp $32$ địa chỉ từ .192 đến .223, còn dư $32$ địa chỉ.
  - `[MỞ RỘNG của f8ac808a]` (id:`f5198c51` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Chia VLSM 10.20.0.0/22 theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $500$, $200$ và $50$ địa chỉ tính cả địa chỉ mạng/broadcast. Mạng con thứ ba và số địa chỉ còn dư là gì?
    - A. 10.20.3.0/25 (10.20.3.0 – 10.20.3.127), còn dư $128$ địa chỉ.
    - B. 10.20.3.64/26 (10.20.3.64 – 10.20.3.127), còn dư $128$ địa chỉ.
    - C. 10.20.3.0/26 (10.20.3.0 – 10.20.3.63), còn dư $192$ địa chỉ. ✅
    - D. 10.20.3.0/27 (10.20.3.0 – 10.20.3.31), còn dư $224$ địa chỉ.
    - *Giải thích:* Đáp án đúng: Đúng: /26 cấp $64$ địa chỉ từ 10.20.3.0 đến 10.20.3.63, còn dư $192$ địa chỉ.
- `[ĐẠI DIỆN]` (id:`fca2c060` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
  **Câu hỏi:** Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ `172.16.66.0/21` là địa chỉ nào?
  - A. `172.16.48.0`
  - B. `172.16.0.0`
  - C. `172.16.64.0` ✅
  - D. `172.16.66.0`
  - *Giải thích:* Đáp án đúng: Đúng: /21 cắt ở octet thứ ba với bước nhảy $2^{24-21}=8$; bội của $8$ ngay dưới $66$ là $64$, nên địa chỉ mạng là 172.16.64.0.
  - `[MỞ RỘNG của fca2c060]` (id:`32128b15` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ 10.45.173.200/20 là địa chỉ nào?
    - A. 10.45.144.0
    - B. 10.45.160.0 ✅
    - C. 10.45.176.0
    - D. 10.45.173.0
    - *Giải thích:* Đáp án đúng: Đúng vì 173 thuộc khối octet thứ ba từ 160 đến 175, nên địa chỉ mạng bắt đầu tại 160.
  - `[MỞ RỘNG của fca2c060]` (id:`cfa00f97` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `t2`])
    **Câu hỏi:** Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ 172.31.205.99/23 là địa chỉ nào?
    - A. 172.31.200.0
    - B. 172.31.202.0
    - C. 172.31.204.0 ✅
    - D. 172.31.206.0
    - *Giải thích:* Đáp án đúng: Đúng vì khối /23 bắt đầu tại 204 chứa các octet thứ ba 204 và 205.
- `[ĐẠI DIỆN]` (id:`fe766e61` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
  **Câu hỏi:** Một tổ chức được cấp dải mạng `192.168.0.0/22` cần chia VLSM cho 3 phòng: Kỹ thuật tối đa $120$ host, Kinh doanh tối đa $60$ host, Kế toán tối đa $30$ host. Bộ tiền tố (prefix) tối ưu nhất lần lượt cấp cho 3 phòng này là gì?
  - A. Kỹ thuật `/25` (126 host); Kinh doanh `/26` (62 host); Kế toán `/28` (14 host).
  - B. Kỹ thuật `/24` (254 host); Kinh doanh `/25` (126 host); Kế toán `/26` (62 host).
  - C. Kỹ thuật `/26` (62 host); Kinh doanh `/27` (30 host); Kế toán `/28` (14 host).
  - D. Kỹ thuật `/25` (126 host); Kinh doanh `/26` (62 host); Kế toán `/27` (30 host). ✅
  - *Giải thích:* Đáp án đúng: Đúng: Áp dụng $2^h-2\ge H$, $120$ host cần /25 ($126$ host), $60$ host cần /26 ($62$ host) và $30$ host cần /27 ($30$ host).
  - `[MỞ RỘNG của fe766e61]` (id:`1952ce0a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một tổ chức được cấp dải mạng 10.10.0.0/21 cần chia VLSM cho 3 phòng: Sản xuất tối đa $250$ host, Hành chính tối đa $120$ host, Nhân sự tối đa $50$ host. Bộ tiền tố (prefix) tối ưu nhất lần lượt cấp cho 3 phòng này là gì?
    - A. Sản xuất /23 (510 host); Hành chính /24 (254 host); Nhân sự /25 (126 host).
    - B. Sản xuất /24 (254 host); Hành chính /25 (126 host); Nhân sự /26 (62 host). ✅
    - C. Sản xuất /25 (126 host); Hành chính /26 (62 host); Nhân sự /27 (30 host).
    - D. Sản xuất /24 (254 host); Hành chính /26 (62 host); Nhân sự /27 (30 host).
    - *Giải thích:* Đáp án đúng: Đúng: 254, 126 và 62 host đều đủ, đồng thời là các khối tối thiểu.
  - `[MỞ RỘNG của fe766e61]` (id:`c331dab3` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p3`])
    **Câu hỏi:** Một tổ chức được cấp dải mạng 172.16.0.0/20 cần chia VLSM cho 3 phòng: Nghiên cứu tối đa $500$ host, Vận hành tối đa $200$ host, Hỗ trợ tối đa $100$ host. Bộ tiền tố (prefix) tối ưu nhất lần lượt cấp cho 3 phòng này là gì?
    - A. Nghiên cứu /22 (1022 host); Vận hành /23 (510 host); Hỗ trợ /24 (254 host).
    - B. Nghiên cứu /24 (254 host); Vận hành /25 (126 host); Hỗ trợ /26 (62 host).
    - C. Nghiên cứu /23 (510 host); Vận hành /24 (254 host); Hỗ trợ /25 (126 host). ✅
    - D. Nghiên cứu /23 (510 host); Vận hành /25 (126 host); Hỗ trợ /26 (62 host).
    - *Giải thích:* Đáp án đúng: Đúng: 510, 254 và 126 host đều đủ, đồng thời là các khối tối thiểu.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t03__p1` (12 đại diện + 21 mở rộng)

CIDR bỏ ranh giới lớp A/B/C cứng nhắc bằng ký hiệu tiền tố `/n` ($n$ bit 1 bên trái làm phần mạng, $h = 32 - n$ bit 0 bên phải làm phần host). Điều kiện khối CIDR hợp lệ: số địa chỉ là $N = 2^h$ và địa chỉ bắt đầu phải chia hết cho $N$.

- `[ĐẠI DIỆN]` (id:`0349ede5` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Hai máy A và B lần lượt có IPv4 192.168.5.10/24 và 192.168.5.200/24. Xét theo địa chỉ và subnet mask, nhận định nào đúng?
  - A. Hai máy thuộc hai subnet khác nhau vì byte cuối khác nhau.
  - B. Máy B dùng địa chỉ broadcast của subnet.
  - C. Hai máy thuộc cùng subnet 192.168.5.0/24. ✅
  - D. Máy A dùng địa chỉ mạng của subnet.
  - *Giải thích:* Đáp án đúng: Đúng: AND cả hai địa chỉ với mặt nạ /24 đều cho địa chỉ mạng 192.168.5.0, nên hai máy thuộc cùng subnet.
  - `[MỞ RỘNG của 0349ede5]` (id:`138dd27f` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Hai máy A và B lần lượt có IPv4 172.16.8.37/26 và 172.16.8.58/26. Xét theo địa chỉ và subnet mask, nhận định nào đúng?
    - A. Hai máy thuộc hai subnet khác nhau vì phần host của chúng khác nhau.
    - B. Hai máy thuộc cùng một subnet 172.16.8.0/26 theo mask đã cho. ✅
    - C. Máy B đang dùng địa chỉ broadcast của subnet mà nó thuộc về.
    - D. Máy A đang dùng địa chỉ mạng của subnet mà nó thuộc về.
    - *Giải thích:* Đáp án đúng: Đúng: cả hai địa chỉ đều thuộc khối 172.16.8.0/26, từ .0 đến .63.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:0fc0eec2` — Cho địa chỉ IPv4 192.168.12.140/26. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0fc0eec2]` `id:448cfc7d` — Cho địa chỉ IPv4 10.8.19.115/28. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con ch…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 0fc0eec2]` `id:92494589` — Cho địa chỉ IPv4 172.16.45.200/27. Địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1676a2ef` — Từ phép chia mạng `160.12.64.0/19` thành các mạng con `/22` (mặt nạ `255.255.252.0`), địa chỉ nào sau đây **KHÔNG PHẢI*…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1676a2ef]` `id:2f147579` — Một tổ chức sở hữu khối 172.20.32.0/20 và chia đều khối này thành các mạng con /23 (mặt nạ 255.255.254.0). Địa chỉ nào…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1676a2ef]` `id:58542b60` — Khối địa chỉ 203.45.64.0/18 được phân hoạch thành các mạng con có cùng tiền tố /21 (mặt nạ 255.255.248.0). Trong các đị…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:1e39f295` — Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng `192.168.10.25/24` là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1e39f295]` `id:26d39293` — Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng 172.16.45.77/26 là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 1e39f295]` `id:c89bcd02` — Địa chỉ mạng, địa chỉ Broadcast và dải Host hợp lệ của mạng 192.168.37.150/22 là gì?
- `[ĐẠI DIỆN]` (id:`41fc23b3` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Được cấp dải `192.168.10.0/24` để chia bằng **VLSM** cho 3 mạng LAN theo thứ tự giảm dần: LAN1 cần 100 host, LAN2 cần 50 host, LAN3 cần 25 host. Ba mạng con tối ưu lần lượt là gì?
  - A. `.0/25`, `.128/26`, `.192/27`. ✅
  - B. `.0/25`, `.128/25`, `.192/26`.
  - C. `.0/26`, `.64/26`, `.128/27`.
  - D. `.0/24`, `.128/26`, `.192/28`.
  - *Giải thích:* Đáp án đúng: Đúng: LAN1 (100)→/25 (.0–.127, 126 host); LAN2 (50)→/26 (.128–.191, 62 host); LAN3 (25)→/27 (.192–.223, 30 host).
  - `[MỞ RỘNG của 41fc23b3]` (id:`10538e40` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Được cấp dải 192.168.50.0/24 để chia bằng VLSM cho 4 mạng LAN theo thứ tự giảm dần: LAN1 cần 120 host, LAN2 cần 60 host, LAN3 cần 20 host, LAN4 cần 10 host. Bốn mạng con tối ưu lần lượt là gì?
    - A. 192.168.50.0/25, 192.168.50.128/26, 192.168.50.192/27, 192.168.50.224/27
    - B. 192.168.50.0/26, 192.168.50.64/26, 192.168.50.128/27, 192.168.50.160/28
    - C. 192.168.50.0/25, 192.168.50.128/26, 192.168.50.192/27, 192.168.50.224/28 ✅
    - D. 192.168.50.0/25, 192.168.50.128/27, 192.168.50.160/27, 192.168.50.192/28
    - *Giải thích:* Đáp án đúng: Đúng: các tiền tố /25, /26, /27, /28 lần lượt đáp ứng tối ưu nhu cầu của bốn mạng LAN.
  - `[MỞ RỘNG của 41fc23b3]` (id:`9df8f2b9` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Được cấp dải 172.16.5.0/24 để chia bằng VLSM cho 3 mạng LAN theo thứ tự giảm dần: LAN1 cần 60 host, LAN2 cần 30 host, LAN3 cần 12 host. Ba mạng con tối ưu lần lượt là gì?
    - A. 172.16.5.0/26, 172.16.5.64/28, 172.16.5.80/28
    - B. 172.16.5.0/26, 172.16.5.64/27, 172.16.5.96/28 ✅
    - C. 172.16.5.0/25, 172.16.5.128/26, 172.16.5.192/28
    - D. 172.16.5.0/26, 172.16.5.64/26, 172.16.5.128/28
    - *Giải thích:* Đáp án đúng: Đúng: các tiền tố /26, /27, /28 lần lượt đáp ứng 60, 30 và 12 host với mức cấp phát tối ưu.
- `[ĐẠI DIỆN]` (id:`4ab1f90d` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Cần cấp subnet tối ưu nhất (ít lãng phí IP nhất) cho 4 phòng máy có số lượng máy tính lần lượt là **5, 10, 100 và 1000** máy. Bộ tiền tố CIDR tối ưu tương ứng là gì?
  - A. `/29, /28, /25, /22`. ✅
  - B. `/30, /28, /25, /22`.
  - C. `/29, /27, /24, /21`.
  - D. `/28, /28, /26, /23`.
  - *Giải thích:* Đáp án đúng: Đúng: 5 máy → 2³-2=6 (/29); 10 máy → 2⁴-2=14 (/28); 100 máy → 2⁷-2=126 (/25); 1000 máy → 2¹⁰-2=1022 (/22).
  - `[MỞ RỘNG của 4ab1f90d]` (id:`cccec30b` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Cần cấp subnet tối ưu nhất (ít lãng phí IP nhất) cho 4 phòng máy có số lượng máy tính lần lượt là 12, 25, 60 và 500 máy. Bộ tiền tố CIDR tối ưu tương ứng là gì?
    - A. /29, /27, /26, /23.
    - B. /28, /28, /25, /22.
    - C. /28, /27, /26, /23. ✅
    - D. /27, /26, /25, /22.
    - *Giải thích:* Đáp án đúng: Đúng vì các khối /28, /27, /26, /23 lần lượt cho 14, 30, 62, 510 host dùng được, vừa đủ và ít lãng phí nhất.
- `[ĐẠI DIỆN]` (id:`5a517c9b` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p1`, `t2`])
  **Câu hỏi:** Một khối địa chỉ mạng đi kèm tiền tố **`/15`** sẽ có Subnet Mask dạng thập phân có dấu chấm tương ứng là bao nhiêu?
  - A. `255.240.0.0`
  - B. `255.255.0.0`
  - C. `255.254.0.0` ✅
  - D. `255.255.255.128`
  - *Giải thích:* Đáp án đúng: Đúng: Tiền tố /15 gồm 8 bit 1 ở octet đầu và 7 bit 1 ở octet thứ hai; $11111110_2=254$, nên mặt nạ là 255.254.0.0.
  - `[MỞ RỘNG của 5a517c9b]` (id:`84189f77` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p1`, `t2`])
    **Câu hỏi:** Một mạng con sử dụng độ dài tiền tố 27 bit. Subnet mask tương ứng khi viết dưới dạng thập phân có dấu chấm là giá trị nào?
    - A. 255.255.255.192
    - B. 255.255.255.240
    - C. 255.255.255.224 ✅
    - D. 255.255.255.248
    - *Giải thích:* Đáp án đúng: Đúng vì 27 bit 1 tạo thành 255.255.255.224.
  - `[MỞ RỘNG của 5a517c9b]` (id:`f25a5871` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p1`, `t2`])
    **Câu hỏi:** Một router được cấu hình với tiền tố mạng /19. Khi nhập subnet mask ở dạng thập phân có dấu chấm, giá trị nào sau đây là đúng?
    - A. 255.255.192.0
    - B. 255.255.224.0 ✅
    - C. 255.255.240.0
    - D. 255.255.248.0
    - *Giải thích:* Đáp án đúng: Đúng vì 19 bit 1 tạo thành 255.255.224.0.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:61c02a4b` — Một ISP được cấp khối `190.100.0.0/16` ($65\,536$ địa chỉ) và phân bổ hết cho: Nhóm 1 gồm 64 khách hàng × 256 địa chỉ (…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 61c02a4b]` `id:3ec76552` — Một ISP được cấp khối 172.20.0.0/18 ($16\,384$ địa chỉ) và phân bổ cho: Nhóm 1 gồm 16 khách hàng × 256 địa chỉ (/24), N…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 61c02a4b]` `id:5d8abdf5` — Một ISP được cấp khối 145.0.0.0/15 ($131\,072$ địa chỉ) và phân bổ cho: Nhóm 1 gồm 128 khách hàng × 256 địa chỉ (/24),…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:90be111d` — Địa chỉ IP nào sau đây nằm **cùng mạng con** với máy có IP `200.200.200.200` và mặt nạ `255.255.255.240`?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 90be111d]` `id:1e137214` — Địa chỉ IP nào sau đây nằm cùng mạng con với máy có IP 172.16.45.78 và mặt nạ 255.255.255.224?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 90be111d]` `id:97c528aa` — Địa chỉ IP nào sau đây nằm cùng mạng con với máy có IP 10.20.130.200 và mặt nạ 255.255.255.192?
- `[ĐẠI DIỆN]` (id:`963eebfc` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `p3`])
  **Câu hỏi:** Một tổ chức cần một khối CIDR liên tiếp chứa ít nhất $1000$ địa chỉ. Khối nhỏ nhất đủ dùng có bao nhiêu địa chỉ và tiền tố nào?
  - A. $1024$ địa chỉ, tiền tố `/22` (phần host $10$ bit). ✅
  - B. $1024$ địa chỉ, tiền tố `/23` (phần host $9$ bit).
  - C. $512$ địa chỉ, tiền tố `/23` (phần host $9$ bit).
  - D. $2048$ địa chỉ, tiền tố `/21` (phần host $11$ bit).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h \ge 1000$ nên $h$ nhỏ nhất là $10$, cho $2^{10}=1024$ địa chỉ và tiền tố $32-10=/22$.
  - `[MỞ RỘNG của 963eebfc]` (id:`08c6932b` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `p3`])
    **Câu hỏi:** Một chi nhánh cần quy hoạch một khối CIDR liên tiếp đủ cấp cho tối thiểu $300$ địa chỉ. Khối nhỏ nhất đáp ứng yêu cầu gồm bao nhiêu địa chỉ và dùng tiền tố nào?
    - A. $256$ địa chỉ, tiền tố /24 (phần host $8$ bit).
    - B. $512$ địa chỉ, tiền tố /23 (phần host $9$ bit). ✅
    - C. $512$ địa chỉ, tiền tố /24 (phần host $8$ bit).
    - D. $1024$ địa chỉ, tiền tố /22 (phần host $10$ bit).
    - *Giải thích:* Đáp án đúng: Đúng: $2^9=512$ là lũy thừa của $2$ nhỏ nhất không dưới $300$, tiền tố là $32-9=23$.
  - `[MỞ RỘNG của 963eebfc]` (id:`ad4abd66` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `p3`])
    **Câu hỏi:** Để phục vụ ít nhất $5000$ đầu cuối trong một vùng địa chỉ liên tục, người quản trị chọn khối CIDR nhỏ nhất có thể. Lựa chọn đúng về kích thước khối và tiền tố là gì?
    - A. $4096$ địa chỉ, tiền tố /20 (phần host $12$ bit).
    - B. $8192$ địa chỉ, tiền tố /20 (phần host $12$ bit).
    - C. $16384$ địa chỉ, tiền tố /18 (phần host $14$ bit).
    - D. $8192$ địa chỉ, tiền tố /19 (phần host $13$ bit). ✅
    - *Giải thích:* Đáp án đúng: Đúng: $2^{13}=8192$ là lũy thừa của $2$ nhỏ nhất không dưới $5000$, tiền tố là $32-13=19$.
- `[ĐẠI DIỆN]` (id:`ac421c4f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong thực hành chia mạng con cho một ISP, điều kiện bắt buộc nào phải thỏa mãn đối với địa chỉ bắt đầu của một khối gồm $N = 2^k$ địa chỉ?
  - A. Địa chỉ đầu, xét như số 32 bit, phải chia hết cho $k$; tức $N$ bit cuối đều bằng `0`.
  - B. Địa chỉ đầu, xét như số 32 bit, phải chia hết cho $N$; tức $k$ bit cuối đều bằng `0`. ✅
  - C. Địa chỉ đầu phải tận cùng bằng `.1` và $k$ bit cuối của phần host đều bằng `1`.
  - D. Địa chỉ đầu có thể nằm bất kỳ đâu miễn khối đủ $N$ địa chỉ liên tiếp không chồng lấn.
  - *Giải thích:* Đáp án đúng: Đúng: Khối CIDR phải căn lề theo kích thước $N=2^k$, nên địa chỉ đầu chia hết cho $N$ và $k$ bit cuối đều bằng 0.
  - `[MỞ RỘNG của ac421c4f]` (id:`83e3aff8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một ISP cần cấp một khối gồm 64 địa chỉ IPv4 liên tiếp cho một khách hàng. Địa chỉ bắt đầu nào dưới đây thỏa mãn điều kiện căn chỉnh của khối CIDR tương ứng?
    - A. 192.168.10.32, vì khối 64 địa chỉ có thể bắt đầu tại bất kỳ bội số nào của 32.
    - B. 192.168.10.96, vì khối 64 địa chỉ có thể bắt đầu tại bất kỳ bội số nào của 32.
    - C. 192.168.10.128, vì địa chỉ đầu chia hết cho 64 và 6 bit cuối đều bằng 0. ✅
    - D. 192.168.10.160, vì khối 64 địa chỉ có thể bắt đầu tại bất kỳ bội số nào của 32.
    - *Giải thích:* Đáp án đúng: 128 là bội số của 64 nên đây là địa chỉ bắt đầu hợp lệ.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:c05600f9` — Cho hai địa chỉ IP: $A = \text{192.168.10.75/26}$ và $B = \text{192.168.10.120/26}$. Hai máy có địa chỉ này có nằm tron…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c05600f9]` `id:2d0f2ff3` — Cho hai địa chỉ IP: $A = 198.51.100.150/28$ và $B = 198.51.100.158/28$. Hai máy có địa chỉ này có nằm trong CÙNG một mạ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của c05600f9]` `id:78720ce3` — Cho hai địa chỉ IP: $A = 172.16.5.140/27$ và $B = 172.16.5.165/27$. Hai máy có địa chỉ này có nằm trong CÙNG một mạng c…

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t03__t1` (10 đại diện + 15 mở rộng)

Nhầm tổng số địa chỉ ($2^h$) với số Host khả dụng ($2^h - 2$) — cần 15 host phải dùng `/27` (30 host), KHÔNG dùng `/28` (chỉ có $16-2=14$ host!).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:22e7227a` — Một tổ chức được cấp khối địa chỉ không phân lớp (CIDR) chứa địa chỉ `205.16.37.39/28`. Địa chỉ đầu tiên (Network), địa…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 22e7227a]` `id:041b3589` — Một ISP cấp cho khách hàng một khối CIDR chứa địa chỉ 172.20.135.210/26. Địa chỉ đầu tiên (Network), địa chỉ cuối cùng…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 22e7227a]` `id:9161bc8b` — Một tổ chức được cấp khối địa chỉ không phân lớp (CIDR) chứa địa chỉ 198.51.100.77/27. Địa chỉ đầu tiên (Network), địa…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:4bbb2a8a` — Để cấp địa chỉ IP khả dụng cho một phòng máy có đúng **10 máy tính** một cách tiết kiệm nhất, nên chọn số bit host và t…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 4bbb2a8a]` `id:7e8fe97a` — Một phòng thực hành cần cấp địa chỉ IP khả dụng cho đúng 25 máy tính theo cách tiết kiệm nhất. Nên chọn số bit host và…
- `[ĐẠI DIỆN]` (id:`5ec1da30` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
  **Câu hỏi:** Một mạng có phần địa chỉ mạng dài **23 bit (`/23`)**. Nếu chia đều mạng này thành **4 mạng con**, tổng số địa chỉ IP (bao gồm cả Network ID và Broadcast) trong mỗi mạng con là bao nhiêu?
  - A. `128` địa chỉ ✅
  - B. `512` địa chỉ
  - C. `256` địa chỉ
  - D. `64` địa chỉ
  - *Giải thích:* Đáp án đúng: Đúng: Chia thành $4=2^2$ mạng con cần mượn $2$ bit, tiền tố mới là /25; còn $h=7$ bit host nên mỗi mạng con có $2^7=128$ địa chỉ.
  - `[MỞ RỘNG của 5ec1da30]` (id:`3d3b88d2` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
    **Câu hỏi:** Giả sử một tổ chức nhận khối địa chỉ /18 và cần tách khối này thành 16 mạng con bằng nhau. Mỗi mạng con thu được chứa tổng cộng bao nhiêu địa chỉ IPv4?
    - A. 512 địa chỉ
    - B. 2048 địa chỉ
    - C. 1024 địa chỉ ✅
    - D. 256 địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng, vì mượn 4 bit cho tiền tố /22, còn 10 bit host nên có $2^{10}=1024$ địa chỉ.
  - `[MỞ RỘNG của 5ec1da30]` (id:`6bb7b11e` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một khối địa chỉ IPv4 có tiền tố /20 được phân hoạch thành 8 mạng con có kích thước bằng nhau. Tính tổng số địa chỉ thuộc mỗi mạng con, kể cả địa chỉ mạng và địa chỉ quảng bá.
    - A. 256 địa chỉ
    - B. 512 địa chỉ ✅
    - C. 1024 địa chỉ
    - D. 128 địa chỉ
    - *Giải thích:* Đáp án đúng: Đúng, vì tiền tố mới /23 để lại 9 bit host nên có $2^9=512$ địa chỉ.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:65cbf96b` — Một mạng con lớp C cần cấp phát địa chỉ IP cho tối thiểu **15 máy trạm (host)** sử dụng được. Để tiết kiệm địa chỉ nhất…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 65cbf96b]` `id:c4f8bac6` — Một mạng con cần cấp địa chỉ IP cho tối thiểu 60 máy trạm sử dụng được. Để tiết kiệm địa chỉ nhất, nên chọn mặt nạ mạng…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7ec26e0d` — Mạng con chứa địa chỉ `192.168.192.10/29` có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7ec26e0d]` `id:55197d68` — Mạng con chứa địa chỉ 10.45.128.200/26 có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host kh…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7ec26e0d]` `id:8d2c98f6` — Mạng con chứa địa chỉ 172.16.80.37/27 có thể gán tối đa bao nhiêu địa chỉ IP hợp lệ cho các thiết bị đầu cuối (Host khả…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:8cc28263` — Một phòng thực hành có **100 máy tính**. Tiền tố Subnet và mặt nạ mạng con tối ưu nhất để cấp đủ IP khả dụng là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8cc28263]` `id:384cc82c` — Một xưởng thực hành cần cấp địa chỉ IP cho 45 thiết bị đầu cuối trong cùng một mạng con. Tiền tố và mặt nạ mạng con nào…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:918cc062` — Một cơ quan cần cấp phát địa chỉ IPv4 liên tục cho **1000 máy tính** trong cùng một mạng con. Tiền tố Subnet nào tối ưu…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 918cc062]` `id:f6784537` — Một cơ quan cần cấp phát địa chỉ IPv4 liên tục cho 3500 máy tính trong cùng một mạng con. Tiền tố Subnet nào tối ưu nhấ…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:9de2fea6` — Một phòng máy nhỏ có đúng **5 máy tính** cần cấp địa chỉ IP khả dụng. Tiền tố Subnet tối ưu nhất (tiết kiệm IP nhất) là…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 9de2fea6]` `id:a0b3f123` — Một chi nhánh có 11 thiết bị đầu cuối cần địa chỉ host khả dụng. Tiền tố mạng con dài nhất vẫn đáp ứng đủ yêu cầu này l…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b981ebee` — Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con **`204.16.156.32/27`**?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b981ebee]` `id:6ed1c60a` — Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con 198.51.100.128/25?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b981ebee]` `id:fd1da63c` — Có tối đa bao nhiêu địa chỉ IP sử dụng được để gán cho các nút mạng trong mạng con 172.16.84.128/26?
- `[ĐẠI DIỆN]` (id:`e770dbaf` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p3`, `t1`])
  **Câu hỏi:** Một phòng ban cần tối thiểu 28 địa chỉ IP cho các máy trạm (host). Nếu chia mạng con VLSM tiết kiệm địa chỉ nhất, cần chọn mặt nạ tiền tố (prefix) nào và có tối đa bao nhiêu host khả dụng?
  - A. /27 (30 host khả dụng). ✅
  - B. /28 (14 host khả dụng).
  - C. /26 (62 host khả dụng).
  - D. /27 (32 host khả dụng).
  - *Giải thích:* Đáp án đúng: Đúng: Cần $2^h-2 \ge 28$ nên chọn $h=5$ bit host, cho $2^5-2=30$ host khả dụng và tiền tố $32-5=/27$.
  - `[MỞ RỘNG của e770dbaf]` (id:`001eb938` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Hệ thống giám sát tại một đơn vị cần địa chỉ riêng cho 500 thiết bị đầu cuối trong cùng một mạng con. Lựa chọn tiền tố tiết kiệm nhất vẫn đáp ứng đủ nhu cầu, kèm số host khả dụng tối đa, là gì?
    - A. /24 (254 host khả dụng).
    - B. /23 (510 host khả dụng). ✅
    - C. /22 (1022 host khả dụng).
    - D. /23 (512 host khả dụng).
    - *Giải thích:* Đáp án đúng: Đúng: $2^9-2=510$ host và tiền tố $32-9=23$.
  - `[MỞ RỘNG của e770dbaf]` (id:`a761dcff` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p3`, `t1`])
    **Câu hỏi:** Một chi nhánh dự kiến triển khai 50 máy tính trong cùng một mạng con. Khi cấp phát theo VLSM sao cho khối địa chỉ vừa đủ nhất, tiền tố mạng con và số địa chỉ host dùng được tương ứng là gì?
    - A. /25 (126 host khả dụng).
    - B. /27 (30 host khả dụng).
    - C. /26 (62 host khả dụng). ✅
    - D. /26 (64 host khả dụng).
    - *Giải thích:* Đáp án đúng: Đúng: $2^6-2=62$ host và tiền tố $32-6=26$.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t03__p2` (10 đại diện + 15 mở rộng)

Chia đều thành ít nhất $S$ mạng con: mượn $b$ bit sao cho $2^b \ge S$ (chọn $b$ nhỏ nhất). Mặt nạ mới là `/(n + b)`. Số host khả dụng mỗi mạng con là $2^h - 2$ (trừ Network ID và Broadcast; riêng liên kết point-to-point RFC 3021 có thể dùng `/31`).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:021e70c8` — Cần dùng mặt nạ mạng con nào để chia đều mạng **`172.16.64.0/18`** thành **16 mạng con**?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 021e70c8]` `id:4843bb75` — Cần dùng mặt nạ mạng con nào để chia đều mạng 192.168.10.0/24 thành 8 mạng con?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 021e70c8]` `id:eb399950` — Cần dùng mặt nạ mạng con nào để chia đều mạng 10.20.0.0/16 thành 32 mạng con?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:147dc4a8` — Từ khối mạng `192.168.10.0/24`, người quản trị cần chia đều để phục vụ **3 mạng LAN** riêng biệt (mỗi LAN tối đa 60 hos…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 147dc4a8]` `id:5e9f6eec` — Từ khối mạng 172.31.5.0/24, người quản trị cần chia đều để phục vụ 6 mạng LAN riêng biệt, mỗi LAN tối đa 25 host. Mặt n…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:15c5c5ec` — Mặt nạ nào cho mỗi mạng con tối đa đúng $62$ host khả dụng?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 15c5c5ec]` `id:afe79920` — Để mỗi mạng con có tối đa đúng $126$ host khả dụng, cần dùng mặt nạ nào?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:5ec1da30` — Một mạng có phần địa chỉ mạng dài **23 bit (`/23`)**. Nếu chia đều mạng này thành **4 mạng con**, tổng số địa chỉ IP (b…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 5ec1da30]` `id:3d3b88d2` — Giả sử một tổ chức nhận khối địa chỉ /18 và cần tách khối này thành 16 mạng con bằng nhau. Mỗi mạng con thu được chứa t…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 5ec1da30]` `id:6bb7b11e` — Một khối địa chỉ IPv4 có tiền tố /20 được phân hoạch thành 8 mạng con có kích thước bằng nhau. Tính tổng số địa chỉ thu…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7b6027d4` — Chia một mạng `/24` thành ít nhất $12$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7b6027d4]` `id:03685e6f` — Chia một mạng /20 thành ít nhất $100$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7b6027d4]` `id:30fa8e40` — Chia một mạng /16 thành ít nhất $50$ mạng con bằng nhau. Nếu mượn số bit ít nhất có thể, cần mượn mấy bit và dùng mặt n…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7d07d469` — Sử dụng mặt nạ `255.255.252.0` để chia mạng **`160.12.64.0/19`** thành các mạng con bằng nhau. Số mạng con thành lập đư…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7d07d469]` `id:15b54e3f` — Sử dụng mặt nạ 255.255.240.0 để chia mạng 172.20.0.0/16 thành các mạng con bằng nhau. Số mạng con thành lập được và số…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7d07d469]` `id:a670b739` — Sử dụng mặt nạ 255.255.255.192 để chia mạng 203.0.113.0/24 thành các mạng con bằng nhau. Số mạng con thành lập được và…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:93cae690` — Một mạng lớp A mặc định (`/8`) nếu **mượn thêm 22 bit** từ phần Host để chia mạng con (Subnet) thì mặt nạ mạng con (`Su…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 93cae690]` `id:0d819a64` — Một khối địa chỉ có tiền tố /12 nếu mượn thêm 11 bit từ phần Host để chia mạng con (Subnet) thì mặt nạ mạng con (Subnet…
- `[ĐẠI DIỆN]` (id:`a2633201` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`])
  **Câu hỏi:** Cần sử dụng mặt nạ mạng con (`Subnet Mask`) nào để chia khối mạng **`10.96.0.0/10`** thành đúng **8 mạng con** bằng nhau?
  - A. `255.240.0.0` (`/12`)
  - B. `255.224.0.0` (`/11`)
  - C. `255.248.0.0` (`/13`) ✅
  - D. `255.0.0.0` (`/8`)
  - *Giải thích:* Đáp án đúng: Đúng: Cần $8=2^3$ mạng con nên mượn thêm $3$ bit, tiền tố mới là $10+3=/13$, tương ứng mặt nạ 255.248.0.0.
  - `[MỞ RỘNG của a2633201]` (id:`52afeadb` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`])
    **Câu hỏi:** Cần sử dụng mặt nạ mạng con (Subnet Mask) nào để chia khối mạng 192.168.16.0/20 thành đúng 8 mạng con bằng nhau?
    - A. 255.255.252.0 (/22)
    - B. 255.255.255.0 (/24)
    - C. 255.255.254.0 (/23) ✅
    - D. 255.255.248.0 (/21)
    - *Giải thích:* Đáp án đúng: Đúng: /23 mượn thêm 3 bit, tạo được 2³ = 8 mạng con.
  - `[MỞ RỘNG của a2633201]` (id:`ae26a927` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`])
    **Câu hỏi:** Cần sử dụng mặt nạ mạng con (Subnet Mask) nào để chia khối mạng 172.16.0.0/12 thành đúng 16 mạng con bằng nhau?
    - A. 255.254.0.0 (/15)
    - B. 255.255.0.0 (/16) ✅
    - C. 255.255.128.0 (/17)
    - D. 255.252.0.0 (/14)
    - *Giải thích:* Đáp án đúng: Đúng: /16 mượn thêm 4 bit, tạo được 2⁴ = 16 mạng con.
- `[ĐẠI DIỆN]` (id:`c51c51f1` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Liên kết điểm–điểm giữa hai router hỗ trợ RFC 3021. Tiền tố nào dùng ít địa chỉ IPv4 nhất mà vẫn gán được cho hai đầu?
  - A. `/31` (`255.255.255.254`): hai địa chỉ đều gán cho hai đầu, không dành broadcast. ✅
  - B. `/30` (`255.255.255.252`): hai địa chỉ host khả dụng, dành network và broadcast.
  - C. `/32` (`255.255.255.255`): một địa chỉ host duy nhất, dành cho tuyến máy chủ.
  - D. `/29` (`255.255.255.248`): sáu địa chỉ host khả dụng, dành network và broadcast.
  - *Giải thích:* Đáp án đúng: Đúng: RFC 3021 cho phép /31 trên liên kết điểm–điểm, dùng cả $2$ địa chỉ cho hai đầu và không dành địa chỉ broadcast.
  - `[MỞ RỘNG của c51c51f1]` (id:`ca528ff0` · diff:`easy` · type:`calculation` · tier:`tier1` · neo:[`p2`])
    **Câu hỏi:** Một khối 198.51.100.64/27 được chia toàn bộ cho các liên kết điểm–điểm giữa hai router hỗ trợ RFC 3021. Số liên kết tối đa cấp được là bao nhiêu?
    - A. 8 liên kết, vì mỗi liên kết phải dùng một mạng con /30 gồm 4 địa chỉ.
    - B. 32 liên kết, vì mỗi liên kết chỉ cần một địa chỉ /32 cho một đầu.
    - C. 16 liên kết, vì mỗi liên kết dùng một mạng con /31 gồm 2 địa chỉ. ✅
    - D. 4 liên kết, vì mỗi liên kết phải dùng một mạng con /29 gồm 8 địa chỉ.
    - *Giải thích:* Đáp án đúng: Đúng: /31 có 2 địa chỉ, cả hai đều gán được cho hai đầu theo RFC 3021.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ee8dfca2` — Một mạng có mặt nạ `/27` (`255.255.255.224`). Nếu thực hiện chia một mạng Lớp C `/24` đều nhau theo mặt nạ `/27`, ta th…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ee8dfca2]` `id:f6efaff7` — Một khối địa chỉ IPv4 có tiền tố /22 được chia đều thành các mạng con có tiền tố /26 (255.255.255.192). Ta thu được bao…

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t03__t2` (5 đại diện + 10 mở rộng)

Nhầm vị trí octet bị cắt với tiền tố `/15` (cắt octet 2: `255.254.0.0`) hay `/20` (cắt octet 3, Block $= 16$: `255.255.240.0`).

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:5a517c9b` — Một khối địa chỉ mạng đi kèm tiền tố **`/15`** sẽ có Subnet Mask dạng thập phân có dấu chấm tương ứng là bao nhiêu?
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 5a517c9b]` `id:84189f77` — Một mạng con sử dụng độ dài tiền tố 27 bit. Subnet mask tương ứng khi viết dưới dạng thập phân có dấu chấm là giá trị n…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 5a517c9b]` `id:f25a5871` — Một router được cấu hình với tiền tố mạng /19. Khi nhập subnet mask ở dạng thập phân có dấu chấm, giá trị nào sau đây l…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7fce073b` — Địa chỉ mạng con (**Network Address**) chứa địa chỉ `172.16.55.255/20` là địa chỉ nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7fce073b]` `id:38bbecc8` — Địa chỉ mạng con (Network Address) chứa địa chỉ 10.45.173.200/18 là địa chỉ nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7fce073b]` `id:b568e974` — Địa chỉ mạng con (Network Address) chứa địa chỉ 172.31.99.250/23 là địa chỉ nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:8b0fb241` — Cho địa chỉ `172.16.8.130/20`. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8b0fb241]` `id:58b62ae2` — Cho địa chỉ 10.45.200.77/18. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8b0fb241]` `id:7ba071ac` — Cho địa chỉ 172.31.145.200/22. Địa chỉ Broadcast và dải Host hợp lệ của mạng con này là gì?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:cf493cae` — Hai địa chỉ nào nằm cùng một mạng con khi cả hai đều dùng tiền tố `/20`?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cf493cae]` `id:45dde898` — Khi dùng tiền tố /22, cặp địa chỉ IP nào sau đây thuộc cùng một mạng con?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của cf493cae]` `id:561561aa` — Hai máy dùng tiền tố /26. Cặp địa chỉ IP nào nằm trong cùng một mạng con?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fca2c060` — Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ `172.16.66.0/21` là địa chỉ nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fca2c060]` `id:32128b15` — Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ 10.45.173.200/20 là địa chỉ nào?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fca2c060]` `id:cfa00f97` — Địa chỉ mạng (Network Address) của mạng con chứa địa chỉ 172.31.205.99/23 là địa chỉ nào?

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t03__p3` (6 đại diện + 12 mở rộng)

VLSM (Variable Length Subnet Mask): Luôn sắp xếp nhu cầu các mạng con theo thứ tự **từ LỚN ĐẾN NHỎ**, cấp khối nhỏ nhất thỏa mãn $2^h \ge \text{Nhu cầu}$ (hoặc $2^h - 2 \ge \text{Host}$) liên tiếp nhau để không bị chồng lấn biên.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:963eebfc` — Một tổ chức cần một khối CIDR liên tiếp chứa ít nhất $1000$ địa chỉ. Khối nhỏ nhất đủ dùng có bao nhiêu địa chỉ và tiền…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 963eebfc]` `id:08c6932b` — Một chi nhánh cần quy hoạch một khối CIDR liên tiếp đủ cấp cho tối thiểu $300$ địa chỉ. Khối nhỏ nhất đáp ứng yêu cầu g…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 963eebfc]` `id:ad4abd66` — Để phục vụ ít nhất $5000$ đầu cuối trong một vùng địa chỉ liên tục, người quản trị chọn khối CIDR nhỏ nhất có thể. Lựa…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:b9fb58d1` — Chia VLSM `10.0.0.0/24` theo thứ tự giảm dần cho ba phòng cần lần lượt $125$, $60$ và $12$ địa chỉ tính cả địa chỉ mạng…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b9fb58d1]` `id:1f592454` — Chia VLSM 192.168.40.0/23 theo thứ tự giảm dần cho ba phòng cần lần lượt 240, 100 và 40 địa chỉ tính cả địa chỉ mạng/br…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của b9fb58d1]` `id:9ac54d14` — Chia VLSM 172.16.8.0/24 theo thứ tự giảm dần cho ba phòng cần lần lượt 110, 55 và 25 địa chỉ tính cả địa chỉ mạng/broad…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:e770dbaf` — Một phòng ban cần tối thiểu 28 địa chỉ IP cho các máy trạm (host). Nếu chia mạng con VLSM tiết kiệm địa chỉ nhất, cần c…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của e770dbaf]` `id:001eb938` — Hệ thống giám sát tại một đơn vị cần địa chỉ riêng cho 500 thiết bị đầu cuối trong cùng một mạng con. Lựa chọn tiền tố…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của e770dbaf]` `id:a761dcff` — Một chi nhánh dự kiến triển khai 50 máy tính trong cùng một mạng con. Khi cấp phát theo VLSM sao cho khối địa chỉ vừa đ…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:ecf335a2` — Chia VLSM `200.10.20.0/24` theo thứ tự giảm dần cho ba nhóm cần 110, 40 và 15 máy chủ khả dụng. Nhóm 15 máy nhận khối n…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ecf335a2]` `id:d4192c9e` — Chia VLSM 192.168.100.0/24 theo thứ tự giảm dần cho bốn nhóm cần 60, 25, 10 và 5 máy chủ khả dụng. Nhóm 10 máy nhận khố…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của ecf335a2]` `id:dc9c97e7` — Chia VLSM 172.16.50.0/24 theo thứ tự giảm dần cho ba nhóm cần 90, 50 và 12 máy chủ khả dụng. Nhóm 12 máy nhận khối nào?
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:f8ac808a` — Chia VLSM `14.24.74.0/24` theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $120$, $60$ và $10$ địa chỉ tính cả địa…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f8ac808a]` `id:98580521` — Chia VLSM 192.168.50.0/24 theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $100$, $50$ và $20$ địa chỉ tính cả địa…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của f8ac808a]` `id:f5198c51` — Chia VLSM 10.20.0.0/22 theo thứ tự lớn đến nhỏ cho ba mạng con cần lần lượt $500$, $200$ và $50$ địa chỉ tính cả địa ch…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fe766e61` — Một tổ chức được cấp dải mạng `192.168.0.0/22` cần chia VLSM cho 3 phòng: Kỹ thuật tối đa $120$ host, Kinh doanh tối đa…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fe766e61]` `id:1952ce0a` — Một tổ chức được cấp dải mạng 10.10.0.0/21 cần chia VLSM cho 3 phòng: Sản xuất tối đa $250$ host, Hành chính tối đa $12…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fe766e61]` `id:c331dab3` — Một tổ chức được cấp dải mạng 172.16.0.0/20 cần chia VLSM cho 3 phòng: Nghiên cứu tối đa $500$ host, Vận hành tối đa $2…

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t03__t3` (0 đại diện + 0 mở rộng)

Khi đổi nhị phân sang thập lục phân, phải nhóm 4 bit từ phải sang trái; nếu nhóm từ trái hoặc quên bổ sung số 0 ở đầu, kết quả có thể sai.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t03__p4` (2 đại diện + 4 mở rộng)

Tổng hợp tuyến (Route Summarization / Supernetting): Đổi các mạng cần gộp sang nhị phân, tìm đúng $p$ bit giống hệt nhau liên tiếp từ trái sang phải → địa chỉ gộp là phần chung đó với tiền tố `/p` (gộp 4 mạng `/24` liên tiếp từ bội của 4 giảm tiền tố đi $\log_2 4 = 2$ thành `/22`).

- `[ĐẠI DIỆN]` (id:`b9c6277e` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Router biên cần gộp (summarize/aggregate) 4 mạng liền kề sau thành một tuyến duy nhất: 172.16.8.0/24, 172.16.9.0/24, 172.16.10.0/24 và 172.16.11.0/24. Tuyến tổng hợp chính xác nhất là gì?
  - A. 172.16.8.0/22. ✅
  - B. 172.16.8.0/23.
  - C. 172.16.8.0/21.
  - D. 172.16.0.0/16.
  - *Giải thích:* Đáp án đúng: Đúng: Bốn mạng /24 liên tiếp bắt đầu tại bội của 4 gộp thành một khối /22, vì tiền tố giảm $\log_2 4=2$ bit, cho 172.16.8.0/22.
  - `[MỞ RỘNG của b9c6277e]` (id:`2214bec2` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Router biên cần gộp (summarize/aggregate) 8 mạng liền kề sau thành một tuyến duy nhất: 192.168.32.0/24, 192.168.33.0/24, 192.168.34.0/24, 192.168.35.0/24, 192.168.36.0/24, 192.168.37.0/24, 192.168.38.0/24 và 192.168.39.0/24. Tuyến tổng hợp chính xác nhất là gì?
    - A. 192.168.32.0/20.
    - B. 192.168.32.0/22.
    - C. 192.168.32.0/21. ✅
    - D. 192.168.0.0/16.
    - *Giải thích:* Đáp án đúng: Đúng: /21 bao phủ đúng 8 mạng /24 liên tiếp từ 192.168.32.0 đến 192.168.39.255.
  - `[MỞ RỘNG của b9c6277e]` (id:`4e018554` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Router biên cần gộp (summarize/aggregate) 2 mạng liền kề sau thành một tuyến duy nhất: 10.20.14.0/24 và 10.20.15.0/24. Tuyến tổng hợp chính xác nhất là gì?
    - A. 10.20.14.0/24.
    - B. 10.20.14.0/23. ✅
    - C. 10.20.12.0/22.
    - D. 10.20.0.0/16.
    - *Giải thích:* Đáp án đúng: Đúng: /23 bao phủ đúng hai mạng /24 liên tiếp 10.20.14.0 và 10.20.15.0.
- `[ĐẠI DIỆN]` (id:`ea4e2873` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p4`])
  **Câu hỏi:** Kỹ thuật tổng hợp tuyến đường (Route Summarization / Supernetting) giúp gộp 4 mạng liên tiếp `192.168.0.0/24`, `192.168.1.0/24`, `192.168.2.0/24`, `192.168.3.0/24` thành một mục định tuyến duy nhất nào?
  - A. `192.168.0.0/23`
  - B. `192.168.0.0/21`
  - C. `192.168.0.0/22` ✅
  - D. `192.168.0.0/24`
  - *Giải thích:* Đáp án đúng: Đúng: Bốn mạng /24 liên tiếp bắt đầu tại bội của 4 có thể gộp bằng cách giảm tiền tố $\log_2 4=2$ bit, từ /24 thành /22.
  - `[MỞ RỘNG của ea4e2873]` (id:`13adaff3` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p4`])
    **Câu hỏi:** Một bộ định tuyến cần gộp 8 mạng con /26 liên tiếp, bắt đầu từ 198.51.96.0/26 và kết thúc ở 198.51.97.192/26, thành một mục định tuyến duy nhất. Mục đó là gì?
    - A. 198.51.96.0/24
    - B. 198.51.96.0/23 ✅
    - C. 198.51.96.0/22
    - D. 198.51.96.0/25
    - *Giải thích:* Đáp án đúng: Đúng: /23 có 512 địa chỉ, tương đương đúng 8 mạng /26 liên tiếp.
  - `[MỞ RỘNG của ea4e2873]` (id:`72fd907e` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p4`])
    **Câu hỏi:** Kỹ thuật tổng hợp tuyến đường (Route Summarization) giúp gộp 8 mạng liên tiếp từ 10.16.8.0/24 đến 10.16.15.0/24 thành một mục định tuyến duy nhất nào?
    - A. 10.16.8.0/22
    - B. 10.16.8.0/20
    - C. 10.16.8.0/21 ✅
    - D. 10.16.8.0/23
    - *Giải thích:* Đáp án đúng: Đúng: /21 bao phủ đúng 8 mạng /24, từ 10.16.8.0 đến 10.16.15.0.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t03__p5` (1 đại diện + 1 mở rộng)

**Đổi nhị phân sang thập lục phân:** Nhóm các bit thành từng cụm **4 bit** từ phải sang trái, bổ sung số 0 ở phía trái nếu cụm cuối chưa đủ 4 bit; mỗi cụm tương ứng với đúng một chữ số thập lục phân. Các giá trị từ 0 đến 9 giữ nguyên, còn 10–15 lần lượt viết là A–F. Ví dụ: $0000_2=0$, $1001_2=9$, $1010_2=\text{A}$ và $1111_2=\text{F}$.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:400bb77d` — Nếu biểu diễn mặt nạ mạng ở dạng nhị phân có `28` bit `1` ở bên trái và `4` bit `0` ở bên phải (`11111111 11111111 1111…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 400bb77d]` `id:47756e4c` — Một mặt nạ mạng con có dạng nhị phân 11111111 11111111 11111111 11000000, tức 26 bit 1 ở bên trái và 6 bit 0 ở bên phải…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t03__p6` (1 đại diện + 1 mở rộng)

**Mẫu giải chuẩn chia VLSM 3 LAN (Ví dụ 5.4 MMT.pdf tr. 180):** Cho mạng gốc `192.168.10.0/24` cần chia cho LAN A ($100$ máy), LAN B ($50$ máy), LAN C ($10$ máy). Bước 1: Sắp xếp từ lớn đến nhỏ ($100 \rightarrow 50 \rightarrow 10$). Bước 2: Tìm $h$ nhỏ nhất sao cho $2^h - 2 \ge \text{Host}$: LAN A ($100$ máy) $\Rightarrow h=7$ (`/25`, Block $128$: `.0/25`, Host `.1–.126`, Broadcast `.127`); LAN B ($50$ máy) $\Rightarrow h=6$ (`/26`, Block $64$: `.128/26`, Host `.129–.190`, Broadcast `.191`); LAN C ($10$ máy) $\Rightarrow h=4$ (`/28`, Block $16$: `.192/28`, Host `.193–.206`, Broadcast `.207`). Lưu ý: đề cho *khối gồm $N$ địa chỉ* dùng $2^h \ge N$; đề cho *phòng $H$ máy/host* bắt buộc dùng $2^h - 2 \ge H$.

- `[ĐẠI DIỆN]` (id:`ca2ce1f1` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Khi chia mạng con VLSM tiết kiệm nhất, cần cấp tiền tố nào cho hai yêu cầu sau: **(1) Một tổ chức xin một khối gồm đúng 16 địa chỉ IPv4**; **(2) Một phòng máy cần địa chỉ IP khả dụng cho đúng 16 máy tính (host)**?
  - A. Cả yêu cầu (1) và yêu cầu (2) đều dùng `/28` (16 địa chỉ).
  - B. Yêu cầu (1) dùng `/27` (32 địa chỉ); yêu cầu (2) dùng `/28` (16 địa chỉ).
  - C. Yêu cầu (1) dùng `/28` (16 địa chỉ); yêu cầu (2) dùng `/27` (30 host khả dụng). ✅
  - D. Cả yêu cầu (1) và yêu cầu (2) đều phải dùng `/27` (32 địa chỉ).
  - *Giải thích:* Đáp án đúng: Đề cho khối gồm N địa chỉ dùng $2^h \ge N$ ($/28 = 16$ địa chỉ); đề cho phòng H máy/host bắt buộc dùng $2^h - 2 \ge H$ (trừ Network và Broadcast: `/28` chỉ có 14 host nên phải chọn `/27` với 30 host). | Đề cho khối gồm N địa chỉ dùng $2^h \ge N$ ($/28 = 16$ địa chỉ); đề cho phòng H máy/host bắt buộc dùng $2^h - 2 \ge H$ (trừ Network và Broadcast: `/28` chỉ có 14 host nên phải chọn `/27` với 30 host).
  - `[MỞ RỘNG của ca2ce1f1]` (id:`c01a3e08` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`p6`])
    **Câu hỏi:** Một công ty áp dụng VLSM tiết kiệm nhất. Bộ phận A cần mạng con cấp địa chỉ IP khả dụng cho đúng 30 thiết bị đầu cuối, còn bộ phận B xin một khối IPv4 gồm đúng 32 địa chỉ để tự chia tiếp. Tiền tố phù hợp cho A và B lần lượt là gì?
    - A. A dùng `/26` (62 host khả dụng); B dùng `/27` (32 địa chỉ).
    - B. A dùng `/27` (30 host khả dụng); B dùng `/26` (64 địa chỉ).
    - C. A dùng `/27` (30 host khả dụng); B dùng `/27` (32 địa chỉ). ✅
    - D. A dùng `/26` (62 host khả dụng); B dùng `/26` (64 địa chỉ).
    - *Giải thích:* Đáp án đúng: Đúng vì `/27` có 32 địa chỉ tổng cộng và 30 host khả dụng.

---

## 4.4. Header IPv4 & phân mảnh

- **`topic_id`:** `mmt_ch3_t04` · **`topic` (tên chuẩn DB):** `Header IPv4 & phân mảnh` · **Blocks:** 12

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t04__f1` (13 đại diện + 14 mở rộng)

| Trường Header IPv4 (20 B cố định) | Byte | Bit | Độ dài & Ý nghĩa nhanh |
| --- | --- | --- | --- |
| `Version` (4b) + `HLEN` (4b) | **Byte 1** | Bit 0–3 / 4–7 | IPv4 = 4; Header $= \text{HLEN} \times 4$ B ($5..15$) |
| **`Service Type / ToS` (DSCP + ECN)** | **Byte 2** | **Bit 8–15** | 8 bit — ưu tiên chất lượng dịch vụ (QoS) |
| `Total Length` (16b) | **Byte 3–4** | Bit 16–31 | 16 bit — Tổng gói $= \text{Header} + \text{Payload}$ |
| **`Identification` (16b)** | **Byte 5–6** | **Bit 32–47** | 16 bit — cùng giá trị cho mọi mảnh cùng gói gốc |
| `Flags` (3b: 0, DF, MF) + `Fragment Offset` (13b) | **Byte 7–8** | Bit 48–63 | Offset $=$ byte đầu mảnh $/ 8$ |
| `TTL` (8b) / `Protocol` (8b) | **B9 / B10** | 64–71 / 72–79 | Protocol: 1 ICMP, 6 TCP, 17 UDP, 50 ESP, 51 AH |
| `Header Checksum` (16b) | **Byte 11–12** | Bit 80–95 | 16 bit — chỉ kiểm tra Header, tính lại mỗi Router |
| `Source IP` / `Destination IP` | **B13–16 / B17–20** | 96–159 | 32 bit mỗi địa chỉ IPv4 |

Payload tối đa mỗi mảnh: $\lfloor (\text{MTU} - \text{Header}) / 8 \rfloor \times 8$.

`DF = 1` và gói $>$ MTU $\Rightarrow$ hủy gói + ICMP Type 3, Code 4 về nguồn.

- `[ĐẠI DIỆN]` (id:`179574e5` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Một datagram IPv4 có tổng độ dài 3.000 byte (gồm 20 byte IP header và 2.980 byte dữ liệu) đi qua liên kết có MTU = 1.500 byte. Các mảnh phân tách (fragment) có giá trị Total Length và Fragment Offset (đơn vị 8 byte) ở mảnh thứ 2 lần lượt là bao nhiêu?
  - A. Total Length = 1.500 byte; Fragment Offset = 185. ✅
  - B. Total Length = 1.500 byte; Fragment Offset = 1.480.
  - C. Total Length = 1.496 byte; Fragment Offset = 185.
  - D. Total Length = 1.500 byte; Fragment Offset = 184.
  - *Giải thích:* Đáp án đúng: Đúng: Payload tối đa mỗi mảnh là $1500-20=1480$ byte, đã chia hết cho 8; mảnh 2 có Total Length $1480+20=1500$ byte và Offset $1480/8=185$.
  - `[MỞ RỘNG của 179574e5]` (id:`58bce8ed` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một datagram IPv4 có tổng độ dài 2600 byte, gồm 20 byte IP header và 2580 byte dữ liệu, đi qua liên kết có MTU = 800 byte. Mảnh phân tách cuối cùng có Total Length và Fragment Offset (đơn vị 8 byte) lần lượt là bao nhiêu?
    - A. Total Length = 252 byte; Fragment Offset = 291.
    - B. Total Length = 272 byte; Fragment Offset = 291. ✅
    - C. Total Length = 272 byte; Fragment Offset = 2328.
    - D. Total Length = 796 byte; Fragment Offset = 291.
    - *Giải thích:* Đáp án đúng: Đúng vì mảnh cuối chứa 252 byte dữ liệu, cộng 20 byte header và offset bằng 2328/8.
  - `[MỞ RỘNG của 179574e5]` (id:`ad9a1bb6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một datagram IPv4 có tổng độ dài 4000 byte, gồm 20 byte IP header và 3980 byte dữ liệu, đi qua liên kết có MTU = 1000 byte. Mảnh phân tách thứ hai có Total Length và Fragment Offset (đơn vị 8 byte) lần lượt là bao nhiêu?
    - A. Total Length = 1000 byte; Fragment Offset = 122.
    - B. Total Length = 996 byte; Fragment Offset = 976.
    - C. Total Length = 996 byte; Fragment Offset = 122. ✅
    - D. Total Length = 980 byte; Fragment Offset = 122.
    - *Giải thích:* Đáp án đúng: Đúng vì mảnh chứa 976 byte dữ liệu, cộng 20 byte header và offset bằng 976/8.
- `[ĐẠI DIỆN]` (id:`245d7e4e` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`])
  **Câu hỏi:** Một mảnh gói tin IPv4 nhận được có `Fragment Offset = 100`, `HLEN = 5` và `Total Length = 100`. Vị trí byte dữ liệu đầu tiên và byte dữ liệu cuối cùng của mảnh này trong datagram gốc là bao nhiêu?
  - A. Byte đầu tiên: $800$; Byte cuối cùng: $880$
  - B. Byte đầu tiên: $800$; Byte cuối cùng: $879$ ✅
  - C. Byte đầu tiên: $100$; Byte cuối cùng: $199$
  - D. Byte đầu tiên: $800$; Byte cuối cùng: $899$
  - *Giải thích:* Đáp án đúng: Đúng: Byte đầu là $100\times8=800$ vì Fragment Offset tính theo đơn vị $8$ byte. Payload có $100-20=80$ byte nên byte cuối là $800+80-1=879$.
  - `[MỞ RỘNG của 245d7e4e]` (id:`8d2d957d` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Xét một mảnh IPv4 có Total Length = $180$ byte, HLEN = $5$ và Fragment Offset = $150$. Xác định chỉ số byte dữ liệu đầu tiên và byte dữ liệu cuối cùng của mảnh trong datagram ban đầu.
    - A. Byte đầu tiên: $1200$; Byte cuối cùng: $1360$
    - B. Byte đầu tiên: $150$; Byte cuối cùng: $309$
    - C. Byte đầu tiên: $1200$; Byte cuối cùng: $1359$ ✅
    - D. Byte đầu tiên: $1200$; Byte cuối cùng: $1379$
    - *Giải thích:* Đáp án đúng: Đúng: vị trí đầu và độ dài dữ liệu đều được tính chính xác.
  - `[MỞ RỘNG của 245d7e4e]` (id:`db6f042d` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`])
    **Câu hỏi:** Một router nhận được một mảnh của datagram IPv4 với Fragment Offset = $45$, HLEN = $6$ và Total Length = $124$ byte. Trong phần dữ liệu của datagram gốc, mảnh này chứa các byte từ vị trí nào đến vị trí nào?
    - A. Byte đầu tiên: $360$; Byte cuối cùng: $459$ ✅
    - B. Byte đầu tiên: $360$; Byte cuối cùng: $460$
    - C. Byte đầu tiên: $45$; Byte cuối cùng: $144$
    - D. Byte đầu tiên: $360$; Byte cuối cùng: $483$
    - *Giải thích:* Đáp án đúng: Đúng: đã nhân Fragment Offset với $8$ và trừ độ dài header.
- `[ĐẠI DIỆN]` (id:`2e0fd565` · diff:`easy` · type:`packet_analysis` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong IPv4 header của một datagram mang UDP, trường Protocol chứa giá trị thập phân nào để phía nhận chuyển dữ liệu lên UDP?
  - A. 17 (0x11), là số hiệu giao thức dành cho UDP trong IPv4 header. ✅
  - B. 6 (0x06), là số hiệu giao thức dành cho UDP trong IPv4 header.
  - C. 1 (0x01), là số hiệu giao thức dành cho UDP trong IPv4 header.
  - D. 53 (0x35), là số hiệu giao thức dành cho UDP trong IPv4 header.
  - *Giải thích:* Đáp án đúng: Đúng: IPv4 Protocol = 17 chỉ UDP. 💡 Nguyên lý gốc (Wireshark và phân tích gói tin): Đọc nhanh thông số gói tin: UDP Payload = UDP Length - 8 ; TCP Payload = IP Total Length - IP Header - TCP Header ; cặp gói hỏi–đáp (DNS Query → Response) có Source Port và Destination Port đảo ngược nhau .
- `[ĐẠI DIỆN]` (id:`30a2fb23` · diff:`medium` · type:`packet_analysis` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong phần cố định 20 byte của Header IPv4 (đánh số byte từ 1, bit từ 0), hai trường **Service Type / ToS (8 bit)** và **Identification (16 bit)** lần lượt nằm ở vị trí nào?
  - A. Byte 1 (Bit `0–7`) và Byte 3–4 (Bit `16–31`).
  - B. Byte 3 (Bit `16–23`) và Byte 7–8 (Bit `48–63`).
  - C. Byte 2 (Bit `8–15`) và Byte 5–6 (Bit `32–47`). ✅
  - D. Byte 9 (Bit `64–71`) và Byte 11–12 (Bit `80–95`).
  - *Giải thích:* Đáp án đúng: Hàng 1 (Byte 1–4): Version+HLEN (Byte 1), Service Type/ToS (Byte 2, bit `8–15`), Total Length (Byte 3–4). Hàng 2 (Byte 5–8): Identification (Byte 5–6, bit `32–47`), Flags+Offset (Byte 7–8). | Hàng 1 (Byte 1–4): Version+HLEN (Byte 1), Service Type/ToS (Byte 2, bit `8–15`), Total Length (Byte 3–4). Hàng 2 (Byte 5–8): Identification (Byte 5–6, bit `32–47`), Flags+Offset (Byte 7–8).
- `[ĐẠI DIỆN]` (id:`54041714` · diff:`hard` · type:`packet_analysis` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một gói IPv4 bắt đầu bằng hex `45 00 00 28 00 01 00 00 01 02 ...`. Giá trị TTL và giao thức tầng trên trong header là gì?
  - A. TTL = $1$; Protocol = $2$ (ICMP).
  - B. TTL = $2$; Protocol = $1$ (ICMP).
  - C. TTL = $16$; Protocol = $17$ (UDP).
  - D. TTL = $1$; Protocol = $2$ (IGMP). ✅
  - *Giải thích:* Đáp án đúng: Đúng: Byte thứ 9 là TTL=01, byte thứ 10 là Protocol=02; mã 2 là IGMP. 💡 Nguyên lý gốc (Header IPv4 & phân mảnh): Trường Total Length (16 bit) là tổng kích thước gói IP (Header + Payload). Trường Protocol cho biết giao thức tầng trên: 1 = ICMP, 6 = TCP, 17 = UDP. Trường TTL giảm 1 sau mỗi router để chống lặp vô hạn.
- `[ĐẠI DIỆN]` (id:`6205db7b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong tiêu đề IPv4 cơ bản 20 byte, ba trường TTL, Protocol và Header Checksum lần lượt nằm ở vị trí byte nào?
  - A. Byte 9, Byte 10 và Byte 11–12. ✅
  - B. Byte 7, Byte 8 và Byte 9–10.
  - C. Byte 5, Byte 6 và Byte 7–8.
  - D. Byte 13, Byte 14 và Byte 15–16.
  - *Giải thích:* Đáp án đúng: Đúng: Hàng thứ ba của header gồm TTL ở byte $9$, Protocol ở byte $10$ và Header Checksum $16$ bit ở byte $11$–$12$.
  - `[MỞ RỘNG của 6205db7b]` (id:`98f9e45b` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong tiêu đề IPv4 cơ bản 20 byte (đánh số byte từ 1), ba trường Identification, Flags và Fragment Offset lần lượt chiếm vị trí nào?
    - A. Byte 3–4, 3 bit đầu của byte 5 và 13 bit còn lại của byte 5–6.
    - B. Byte 5–6, 3 bit đầu của byte 7 và 13 bit còn lại của byte 7–8. ✅
    - C. Byte 7–8, 3 bit đầu của byte 9 và 13 bit còn lại của byte 9–10.
    - D. Byte 9–10, 3 bit đầu của byte 11 và 13 bit còn lại của byte 11–12.
    - *Giải thích:* Đáp án đúng: Đúng vì Identification ở byte 5–6, Flags và Fragment Offset ở byte 7–8.
- `[ĐẠI DIỆN]` (id:`723fd179` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trường `Header Checksum` trong gói tin IPv4 kiểm tra tính toàn vẹn cho phần nào và tại sao Router trung gian phải tính toán lại giá trị này khi chuyển tiếp gói tin?
  - A. Kiểm tra cả header và payload; router tính lại vì TTL thay đổi khi chuyển tiếp.
  - B. Chỉ kiểm tra IPv4 header; router không tính lại dù TTL thay đổi khi chuyển tiếp.
  - C. Chỉ kiểm tra IPv4 header; router tính lại vì TTL thay đổi khi chuyển tiếp gói. ✅
  - D. Chỉ kiểm tra phần payload; router tính lại vì địa chỉ MAC thay đổi mỗi chặng.
  - *Giải thích:* Đáp án đúng: Đúng: Header Checksum chỉ tính trên IPv4 header. Khi router giảm TTL, nội dung header thay đổi nên phải tính lại checksum trước khi chuyển tiếp.
- `[ĐẠI DIỆN]` (id:`7eadb4c4` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Một datagram IPv4 dài 1.020 byte (gồm 20 byte header và 1.000 byte payload) đi qua liên kết có MTU = 500 byte. Vì payload mỗi mảnh (trừ mảnh cuối) phải là bội số của 8 byte, mảnh thứ nhất mang tối đa bao nhiêu byte payload và có trường Total Length bằng bao nhiêu?
  - A. Payload = 480 byte; Total Length = 500 byte. ✅
  - B. Payload = 472 byte; Total Length = 492 byte.
  - C. Payload = 480 byte; Total Length = 480 byte.
  - D. Payload = 488 byte; Total Length = 508 byte.
  - *Giải thích:* Đáp án đúng: Đúng: Payload tối đa là $\lfloor(500-20)/8\rfloor\times8=480$ byte, đã là bội số của $8$. Total Length bằng $480+20=500$ byte.
  - `[MỞ RỘNG của 7eadb4c4]` (id:`1ca54e69` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một datagram IPv4 có IHL = 6, tức header dài 24 byte, chứa 2.400 byte dữ liệu và cần đi qua liên kết có MTU = 900 byte. Khi phân mảnh, mảnh đầu tiên mang tối đa bao nhiêu byte payload và trường Total Length của nó bằng bao nhiêu?
    - A. Payload = 876 byte; Total Length = 900 byte.
    - B. Payload = 872 byte; Total Length = 896 byte. ✅
    - C. Payload = 872 byte; Total Length = 900 byte.
    - D. Payload = 864 byte; Total Length = 888 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì 872 byte là bội số của 8 lớn nhất không vượt quá dung lượng 876 byte.
  - `[MỞ RỘNG của 7eadb4c4]` (id:`1ee2a4f6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một router phải phân mảnh datagram IPv4 có header 20 byte và 1.500 byte dữ liệu để gửi qua liên kết MTU = 650 byte. Nếu mảnh đầu tiên được lấp đầy tối đa theo quy tắc payload của mảnh chưa phải mảnh cuối là bội số của 8 byte, payload và Total Length của mảnh này lần lượt bằng bao nhiêu?
    - A. Payload = 630 byte; Total Length = 650 byte.
    - B. Payload = 616 byte; Total Length = 636 byte.
    - C. Payload = 624 byte; Total Length = 644 byte. ✅
    - D. Payload = 632 byte; Total Length = 652 byte.
    - *Giải thích:* Đáp án đúng: Đúng vì payload 624 byte là bội số của 8 lớn nhất trong giới hạn 630 byte.
- `[ĐẠI DIỆN]` (id:`8be7b3a8` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
  **Câu hỏi:** Trong một gói tin IPv4, trường `HLEN` (IHL) có giá trị nhị phân `1000`. Gói tin này đang mang bao nhiêu byte ở trường Tùy chọn (`Options`)?
  - A. $32\text{ byte}$
  - B. $12\text{ byte}$ ✅
  - C. $8\text{ byte}$
  - D. $20\text{ byte}$
  - *Giải thích:* Đáp án đúng: Đúng: $\text{HLEN}=1000_2=8$ nên header dài $8\times4=32$ byte; trừ $20$ byte cố định còn $12$ byte Options.
  - `[MỞ RỘNG của 8be7b3a8]` (id:`80b5be06` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một gói tin IPv4 có trường IHL (HLEN) bằng $0110_2$. Trường Options của gói tin này dài bao nhiêu byte?
    - A. $20\text{ byte}$
    - B. $24\text{ byte}$
    - C. $4\text{ byte}$ ✅
    - D. $6\text{ byte}$
    - *Giải thích:* Đáp án đúng: Đúng: $6 \times 4 - 20 = 4$ byte.
  - `[MỞ RỘNG của 8be7b3a8]` (id:`d2a555c4` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p1`])
    **Câu hỏi:** Một gói tin IPv4 có trường Options dài 16 byte. Giá trị nhị phân của trường IHL (HLEN) là bao nhiêu?
    - A. $0100_2$
    - B. $1001_2$ ✅
    - C. $0111_2$
    - D. $1111_2$
    - *Giải thích:* Đáp án đúng: Đúng: $(20 + 16) / 4 = 9 = 1001_2$.
- `[ĐẠI DIỆN]` (id:`cde074f1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong gói tin IPv4, trường Protocol có giá trị 1, 6, 17, 50 và 51 lần lượt tương ứng với các giao thức nào?
  - A. ICMP, TCP, UDP, ESP (IPsec) và AH (IPsec). ✅
  - B. TCP, UDP, ICMP, AH (IPsec) và ESP (IPsec).
  - C. UDP, ICMP, TCP, OSPF và RIP.
  - D. ARP, TCP, UDP, HTTP và DNS.
  - *Giải thích:* Đáp án đúng: Đúng: $1=$ ICMP, $6=$ TCP, $17=$ UDP, $50=$ ESP và $51=$ AH, trong đó ESP/AH là hai giao thức của IPsec.
- `[ĐẠI DIỆN]` (id:`e0b3fe42` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
  **Câu hỏi:** Một datagram IPv4 có Total Length = 2.000 byte (20 byte header + 1.980 byte payload) đi qua liên kết có MTU = 800 byte. Số mảnh (fragment) được tạo ra và giá trị cờ MF, Fragment Offset của mảnh CUỐI CÙNG lần lượt là bao nhiêu?
  - A. 3 mảnh; MF = 0; Fragment Offset = 194. ✅
  - B. 3 mảnh; MF = 1; Fragment Offset = 194.
  - C. 2 mảnh; MF = 0; Fragment Offset = 97.
  - D. 3 mảnh; MF = 0; Fragment Offset = 195.
  - *Giải thích:* Đáp án đúng: Đúng: Payload tối đa mỗi mảnh là $\lfloor(800-20)/8\rfloor\times8=776$ byte, nên $1.980$ byte cần $3$ mảnh; mảnh cuối bắt đầu tại byte $2\times776=1.552$, cho Offset $=1.552/8=194$ và $MF=0$.
  - `[MỞ RỘNG của e0b3fe42]` (id:`5671caac` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Router nhận một datagram IPv4 dài 2.540 byte, trong đó header chiếm 20 byte, rồi phải chuyển tiếp qua liên kết có MTU 700 byte. Sau khi phân mảnh, tổng số mảnh, cờ MF và Fragment Offset của mảnh cuối là bao nhiêu?
    - A. 4 mảnh; MF = 0; Fragment Offset = 240.
    - B. 4 mảnh; MF = 1; Fragment Offset = 255.
    - C. 4 mảnh; MF = 0; Fragment Offset = 255. ✅
    - D. 5 mảnh; MF = 0; Fragment Offset = 255.
    - *Giải thích:* Đáp án đúng: Đúng: cần 4 mảnh, mảnh cuối có MF = 0 và offset 255.
  - `[MỞ RỘNG của e0b3fe42]` (id:`66a2efd6` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một gói IPv4 có Total Length bằng 1.820 byte và header 20 byte được gửi qua đường truyền có MTU 560 byte. Hãy xác định số mảnh tạo thành cùng giá trị MF và Fragment Offset của mảnh cuối.
    - A. 4 mảnh; MF = 0; Fragment Offset = 202.
    - B. 4 mảnh; MF = 0; Fragment Offset = 201. ✅
    - C. 3 mảnh; MF = 0; Fragment Offset = 201.
    - D. 4 mảnh; MF = 1; Fragment Offset = 201.
    - *Giải thích:* Đáp án đúng: Đúng: có 4 mảnh, mảnh cuối có MF = 0 và offset 201.
- `[ĐẠI DIỆN]` (id:`e87a7792` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p4`])
  **Câu hỏi:** Một gói tin IPv4 có Header cơ bản $20\text{ byte}$ và phần dữ liệu (Payload) dài $3000\text{ byte}$ (Tổng độ dài $3020\text{ byte}$) đi qua một mạng có $MTU = 1500\text{ byte}$. Thông số của mảnh thứ 3 (mảnh cuối cùng) sau phân mảnh là gì?
  - A. Gói tin bị chia làm 2 mảnh đều nhau mỗi mảnh $1500\text{ byte}$ dữ liệu.
  - B. Payload = $40\text{ byte}$, Total Length = $60\text{ byte}$, Offset = $2960$, cờ `M = 0`.
  - C. Payload = $40\text{ byte}$, Total Length = $60\text{ byte}$, Offset = $370$, cờ `M = 0`. ✅
  - D. Payload = $20\text{ byte}$, Total Length = $40\text{ byte}$, Offset = $370$, cờ `M = 1`.
  - *Giải thích:* Đáp án đúng: Đúng: Hai mảnh đầu chở $1480+1480=2960$ byte, còn lại $40$ byte payload nên Total Length $=20+40=60$ byte, Offset $=2960/8=370$ và mảnh cuối có $M=0$.
  - `[MỞ RỘNG của e87a7792]` (id:`1070a058` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p4`])
    **Câu hỏi:** Một gói tin IPv4 có Header cơ bản $20\text{ byte}$ và phần dữ liệu (Payload) dài $2500\text{ byte}$ đi qua một mạng có $MTU = 1000\text{ byte}$. Thông số của mảnh thứ 3 (mảnh cuối cùng) sau phân mảnh là gì?
    - A. Payload = $540\text{ byte}$, Total Length = $560\text{ byte}$, Offset = $245$, cờ M = 0.
    - B. Payload = $548\text{ byte}$, Total Length = $568\text{ byte}$, Offset = $1952$, cờ M = 0.
    - C. Payload = $548\text{ byte}$, Total Length = $568\text{ byte}$, Offset = $244$, cờ M = 0. ✅
    - D. Payload = $548\text{ byte}$, Total Length = $568\text{ byte}$, Offset = $244$, cờ M = 1.
    - *Giải thích:* Đáp án đúng: Đúng: Payload $548\text{ byte}$, Total Length $568\text{ byte}$, Offset $244$, M = 0.
- `[ĐẠI DIỆN]` (id:`fe54ecf0` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
  **Câu hỏi:** Một gói tin IPv4 mang $1500\text{ byte}$ dữ liệu (chưa tính Header) với Header không có Options ($20\text{ byte}$). Giá trị trường `Total Length` trong Header IPv4 này sẽ ghi là bao nhiêu (ở thập phân và hex)?
  - A. $1480\text{ byte}$ (`0x05C8`)
  - B. $1500\text{ byte}$ (`0x05DC`)
  - C. $1520\text{ byte}$ (`0x05F0`) ✅
  - D. $20\text{ byte}$ (`0x0014`)
  - *Giải thích:* Đáp án đúng: Đúng vì Total Length là tổng kích thước gói IP: $1500 + 20 = 1520\text{ byte} = \text{0x05F0}$.
  - `[MỞ RỘNG của fe54ecf0]` (id:`7e2d0319` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`f1`, `p2`])
    **Câu hỏi:** Tại nút gửi, phần tải tin đưa xuống tầng mạng có kích thước $1240\text{ byte}$, còn phần đầu IPv4 chiếm $24\text{ byte}$ do có thêm Options. Trường Total Length trong Header IPv4 phải mang giá trị nào dưới dạng thập phân và thập lục phân?
    - A. $1240\text{ byte}$ ( 0x04D8 )
    - B. $1264\text{ byte}$ ( 0x04F0 ) ✅
    - C. $1216\text{ byte}$ ( 0x04C0 )
    - D. $1288\text{ byte}$ ( 0x0508 )
    - *Giải thích:* Đáp án đúng: Cộng Header với dữ liệu rồi đổi kết quả sang hex.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 5df3232b]` (id:`a4563526` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`f1`])
    **Câu hỏi:** Khi tầng Mạng tại máy nhận giải đóng gói một gói **IPv4 Packet** (có trường Protocol = 6), phần tải bên trong được chuyển lên tầng Giao vận là gì?
    - A. Đoạn TCP (TCP Segment). ✅
    - B. Gói tin UDP (UDP Datagram).
    - C. Khung Ethernet (Ethernet Frame).
    - D. Bản tin ICMP Echo.
    - *Giải thích:* Đáp án đúng: Đúng: Mã Protocol = 6 định danh gói tải bên trong là một TCP Segment.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t04__p1` (3 đại diện + 4 mở rộng)

Header IPv4 tối thiểu 20 byte (`HLEN = 5`, đơn vị là từ 4-byte) và tối đa 60 byte (`HLEN = 15`, tối đa 40 byte Options). Nếu 4 bit đầu là `0100` (=4, IPv4) mà 4 bit HLEN nhỏ hơn 5 (như `0010` = 2) thì gói tin lỗi và bị hủy ngay.

- `[ĐẠI DIỆN]` (id:`3cd30d25` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`])
  **Câu hỏi:** Một gói tin IPv4 nhận được có 8 bit đầu tiên là `01000010`. Thiết bị nhận sẽ làm gì với gói tin này và tại sao?
  - A. Chấp nhận gói: `IHL=2` cho header $20$ byte, đúng kích thước tối thiểu.
  - B. Loại bỏ gói: `IHL=2` cho header $8$ byte, nhỏ hơn tối thiểu $20$ byte. ✅
  - C. Loại bỏ gói: `Version=4` cho biết đây là gói IPv6 không tương thích.
  - D. Chuyển tiếp gói: `IHL=2` cho header $66$ byte gồm cả phần tùy chọn.
  - *Giải thích:* Đáp án đúng: Đúng: IHL $=2$ cho header $2\times4=8$ byte, nhỏ hơn header IPv4 tối thiểu $20$ byte tương ứng IHL $=5$. Vì vậy gói tin không hợp lệ và bị loại bỏ.
  - `[MỞ RỘNG của 3cd30d25]` (id:`991bd08e` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`])
    **Câu hỏi:** Một gói tin IPv4 nhận được có 8 bit đầu tiên là 01000110. Thiết bị nhận sẽ xử lý phần header của gói tin này như thế nào?
    - A. Loại bỏ gói: IHL=6 cho header 6 byte, nhỏ hơn kích thước tối thiểu 20 byte.
    - B. Chấp nhận gói: IHL=6 cho header 24 byte, gồm 20 byte cố định và 4 byte tùy chọn. ✅
    - C. Loại bỏ gói: Version=4 cho biết đây là gói IPv6 nên không tương thích với IPv4.
    - D. Chuyển tiếp gói: IHL=6 cho header 70 byte, gồm phần cố định và phần tùy chọn.
    - *Giải thích:* Đáp án đúng: Đúng vì $6 \times 4 = 24$ byte, vượt 20 byte tối thiểu do có tùy chọn.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:8be7b3a8` — Trong một gói tin IPv4, trường `HLEN` (IHL) có giá trị nhị phân `1000`. Gói tin này đang mang bao nhiêu byte ở trường T…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8be7b3a8]` `id:80b5be06` — Một gói tin IPv4 có trường IHL (HLEN) bằng $0110_2$. Trường Options của gói tin này dài bao nhiêu byte?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 8be7b3a8]` `id:d2a555c4` — Một gói tin IPv4 có trường Options dài 16 byte. Giá trị nhị phân của trường IHL (HLEN) là bao nhiêu?
- `[ĐẠI DIỆN]` (id:`928b6a13` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `p2`])
  **Câu hỏi:** Một gói tin IPv4 có `HLEN = 5` và trường `Total Length` có giá trị thập lục phân `0x0028`. Gói tin này đang chở bao nhiêu byte dữ liệu tải (Payload)?
  - A. $20\text{ byte}$ ✅
  - B. $40\text{ byte}$
  - C. $60\text{ byte}$
  - D. $8\text{ byte}$
  - *Giải thích:* Đáp án đúng: Đúng: Header dài $5 \times 4 = 20\text{ byte}$, còn Total Length $0x0028 = 40\text{ byte}$, nên Payload $= 40 - 20 = 20\text{ byte}$.
  - `[MỞ RỘNG của 928b6a13]` (id:`68cfc0ec` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `p2`])
    **Câu hỏi:** Một datagram IPv4 có HLEN = 7, còn trường Total Length chứa giá trị 0x005A. Phần dữ liệu tải của datagram có độ dài bao nhiêu byte?
    - A. $28\text{ byte}$
    - B. $62\text{ byte}$ ✅
    - C. $90\text{ byte}$
    - D. $83\text{ byte}$
    - *Giải thích:* Đáp án đúng: Đúng: $90-(7\times4)=62$ byte.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t04__t1` (1 đại diện + 2 mở rộng)

Quên trừ đi 20 byte IP Header khỏi MTU trước khi làm tròn xuống bội số của 8.

- `[ĐẠI DIỆN]` (id:`0c8430ac` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t1`])
  **Câu hỏi:** Một gói tin IPv4 (Header $20\text{ byte}$, `DF = 0`) cần đi qua liên kết có $\text{MTU} = 600\text{ byte}$. Kích thước phần dữ liệu (`Payload`) tối đa mà mỗi mảnh (trừ mảnh cuối) có thể mang là bao nhiêu byte?
  - A. $580\text{ byte}$
  - B. $600\text{ byte}$
  - C. $592\text{ byte}$
  - D. $576\text{ byte}$ ✅
  - *Giải thích:* Đáp án đúng: Phải trừ 20 byte IP Header khỏi MTU trước rồi mới làm tròn xuống bội số của 8: $\lfloor(600 - 20)/8\rfloor \times 8 = 72 \times 8 = 576\text{ byte}$. | Phải trừ 20 byte IP Header khỏi MTU trước rồi mới làm tròn xuống bội số của 8: $\lfloor(600 - 20)/8\rfloor \times 8 = 72 \times 8 = 576\text{ byte}$.
  - `[MỞ RỘNG của 0c8430ac]` (id:`091dc179` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một datagram IPv4 được chia thành ít nhất ba mảnh. Mảnh thứ nhất mang $576\text{ byte}$ dữ liệu, mảnh thứ hai mang $400\text{ byte}$ dữ liệu và cả hai đều có $\text{MF} = 1$. Giá trị Fragment Offset của mảnh thứ ba là bao nhiêu?
    - A. $976$ (đơn vị $8\text{ byte}$)
    - B. $72$ (đơn vị $8\text{ byte}$)
    - C. $122$ (đơn vị $8\text{ byte}$) ✅
    - D. $50$ (đơn vị $8\text{ byte}$)
    - *Giải thích:* Đáp án đúng: Đúng: $(576 + 400) / 8 = 122$.
  - `[MỞ RỘNG của 0c8430ac]` (id:`6b5340d2` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`t1`])
    **Câu hỏi:** Một router phải chuyển tiếp gói tin IPv4 có $\text{IHL} = 6$ và $\text{DF} = 0$ qua liên kết ra có $\text{MTU} = 900\text{ byte}$. Phần dữ liệu tối đa mà mỗi mảnh không phải mảnh cuối có thể mang là bao nhiêu?
    - A. $876\text{ byte}$
    - B. $872\text{ byte}$ ✅
    - C. $880\text{ byte}$
    - D. $900\text{ byte}$
    - *Giải thích:* Đáp án đúng: Đúng: $900 - 24 = 876$, làm tròn xuống thành $872$.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t04__p2` (7 đại diện + 2 mở rộng)

Trường `Total Length` (16 bit) là tổng kích thước gói IP (Header + Payload). Trường `Protocol` cho biết giao thức tầng trên: `1` = ICMP, `6` = TCP, `17` = UDP. Trường `TTL` giảm 1 sau mỗi router để chống lặp vô hạn.

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2e0fd565` — Trong IPv4 header của một datagram mang UDP, trường Protocol chứa giá trị thập phân nào để phía nhận chuyển dữ liệu lên…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:54041714` — Một gói IPv4 bắt đầu bằng hex `45 00 00 28 00 01 00 00 01 02 ...`. Giá trị TTL và giao thức tầng trên trong header là g…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:723fd179` — Trường `Header Checksum` trong gói tin IPv4 kiểm tra tính toàn vẹn cho phần nào và tại sao Router trung gian phải tính…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:928b6a13` — Một gói tin IPv4 có `HLEN = 5` và trường `Total Length` có giá trị thập lục phân `0x0028`. Gói tin này đang chở bao nhi…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 928b6a13]` `id:68cfc0ec` — Một datagram IPv4 có HLEN = 7, còn trường Total Length chứa giá trị 0x005A. Phần dữ liệu tải của datagram có độ dài bao…
- `[ĐẠI DIỆN]` (id:`b0fae5ea` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Trong Header IPv4, trường `Protocol` mang giá trị lần lượt là `1`, `6` và `17` ám chỉ phần dữ liệu (Payload) được giao cho ba giao thức nào tương ứng?
  - A. IGMP (`1`), OSPF (`6`) và DNS (`17`)
  - B. ARP (`1`), UDP (`6`) và TCP (`17`)
  - C. ICMP (`1`), TCP (`6`) và UDP (`17`) ✅
  - D. TCP (`1`), ICMP (`6`) và HTTP (`17`)
  - *Giải thích:* Đáp án đúng: Đúng: Trường Protocol dùng mã $1$ cho ICMP, $6$ cho TCP và $17$ cho UDP để máy đích chuyển Payload lên đúng giao thức xử lý.
- `[ĐẠI DIỆN]` (id:`b4120b71` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`])
  **Câu hỏi:** Vai trò chính của trường `TTL` (Time To Live) trong Header gói tin IPv4 là gì?
  - A. Giới hạn thời gian chờ: router giảm TTL theo mili-giây, hủy gói khi hết thời gian chờ.
  - B. Giới hạn kích thước gói: router giảm TTL theo số byte, phân mảnh gói khi TTL về 0.
  - C. Giới hạn số cổng đích: router giảm TTL mỗi lần NAT, hủy gói khi không còn cổng trống.
  - D. Giới hạn số chặng: router giảm TTL ít nhất 1, hủy gói khi TTL về 0 để tránh lặp vô hạn. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi router giảm TTL ít nhất $1$; khi TTL về $0$ gói bị hủy, nhờ đó gói không thể lặp vô hạn trong mạng.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:fe54ecf0` — Một gói tin IPv4 mang $1500\text{ byte}$ dữ liệu (chưa tính Header) với Header không có Options ($20\text{ byte}$). Giá…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của fe54ecf0]` `id:7e2d0319` — Tại nút gửi, phần tải tin đưa xuống tầng mạng có kích thước $1240\text{ byte}$, còn phần đầu IPv4 chiếm $24\text{ byte}…

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t04__t2` (2 đại diện + 4 mở rộng)

Quên chia 8 khi tính trường Fragment Offset, hoặc đánh nhầm cờ `MF = 1` cho mảnh cuối cùng (mảnh cuối luôn có `MF = 0`).

- `[ĐẠI DIỆN]` (id:`1bfd8ffb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
  **Câu hỏi:** Trong tiêu đề gói tin IPv4 (`Header IPv4`), cờ phân mảnh (`More Fragments - MF`) mang giá trị bằng bao nhiêu để báo hiệu đây là **mảnh cuối cùng** (hoặc gói không bị phân mảnh)?
  - A. Giá trị `1`: không còn mảnh nào phía sau mảnh hiện tại.
  - B. Giá trị `0`: còn ít nhất một mảnh nữa phía sau mảnh hiện tại.
  - C. Giá trị `0`: không còn mảnh nào phía sau mảnh hiện tại. ✅
  - D. Giá trị `1`: mảnh hiện tại là gói nguyên vẹn chưa phân mảnh.
  - *Giải thích:* Đáp án đúng: Đúng: Mảnh cuối có $MF=0$; gói không bị phân mảnh cũng có $MF=0$ và Fragment Offset bằng 0.
  - `[MỞ RỘNG của 1bfd8ffb]` (id:`e06be736` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
    **Câu hỏi:** Trong header IPv4, cờ DF (Don't Fragment) trong trường Flags được đặt bằng 1. Khi router nhận gói tin này và thấy kích thước gói lớn hơn MTU của liên kết đầu ra, router phải xử lý thế nào?
    - A. Phân mảnh gói tin thành các mảnh nhỏ hơn MTU rồi chuyển tiếp tất cả các mảnh đi tiếp.
    - B. Không phân mảnh gói tin, loại bỏ gói và có thể gửi thông báo lỗi ICMP về nguồn gửi. ✅
    - C. Chỉ phân mảnh gói tin khi cờ MF bằng 0, còn các trường hợp khác thì chuyển tiếp nguyên vẹn.
    - D. Đặt trường Fragment Offset bằng 0 rồi chuyển tiếp nguyên gói tin qua liên kết đầu ra.
    - *Giải thích:* Đáp án đúng: Đúng: DF = 1 buộc router không phân mảnh, phải loại bỏ gói quá lớn so với MTU.
- `[ĐẠI DIỆN]` (id:`88b096de` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
  **Câu hỏi:** Một gói tin IPv4 có phần dữ liệu (`IP Payload`) dài $1200\text{ bytes}$ bị phân tách tại Router thành 3 mảnh có kích thước dữ liệu lần lượt là $552\text{ bytes}$, $552\text{ bytes}$ và $96\text{ bytes}$. Giá trị trường **`Fragment Offset`** của 3 mảnh lần lượt là bao nhiêu?
  - A. `0`, `552`, `1104`
  - B. `0`, `70`, `140`
  - C. `552`, `552`, `96`
  - D. `0`, `69`, `138` ✅
  - *Giải thích:* Đáp án đúng: Đúng: Byte bắt đầu của ba mảnh là $0$, $552$ và $1104$; chia cho $8$ được Fragment Offset lần lượt $0$, $69$ và $138$.
  - `[MỞ RỘNG của 88b096de]` (id:`023e0452` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một gói tin IPv4 có phần dữ liệu dài 2000 bytes, được router phân tách thành 3 mảnh có kích thước dữ liệu lần lượt là 800 bytes, 800 bytes và 400 bytes. Giá trị trường Fragment Offset của 3 mảnh lần lượt là bao nhiêu?
    - A. 0, 800, 1600
    - B. 0, 200, 100
    - C. 0, 100, 200 ✅
    - D. 100, 200, 300
    - *Giải thích:* Đáp án đúng: Đúng vì offset lần lượt là 0, 800/8 và 1600/8.
  - `[MỞ RỘNG của 88b096de]` (id:`872f3efe` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một gói tin IPv4 có phần dữ liệu dài 1904 bytes, được router phân tách thành 3 mảnh có kích thước dữ liệu lần lượt là 752 bytes, 688 bytes và 464 bytes. Giá trị trường Fragment Offset của 3 mảnh lần lượt là bao nhiêu?
    - A. 0, 752, 1440
    - B. 0, 94, 180 ✅
    - C. 0, 94, 86
    - D. 94, 180, 238
    - *Giải thích:* Đáp án đúng: Đúng vì offset lần lượt là 0, 752/8 và 1440/8.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của c8dcf822]` (id:`10d2b828` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`, `t2`])
    **Câu hỏi:** Một mảnh của datagram IPv4 có cờ MF = 1. Điều này cho máy đích biết điều gì về vị trí của mảnh đó trong datagram gốc?
    - A. Đây là mảnh cuối cùng; phía sau nó không còn mảnh nào của datagram nữa.
    - B. Đây là mảnh đầu tiên; trường Fragment Offset của nó luôn luôn bằng không.
    - C. Đây chưa phải mảnh cuối; phía sau nó vẫn còn ít nhất một mảnh tiếp theo. ✅
    - D. Đây là mảnh duy nhất; datagram gốc không bị phân mảnh trên đường truyền.
    - *Giải thích:* Đáp án đúng: Đúng: MF = 1 nghĩa là còn ít nhất một mảnh nữa phía sau mảnh hiện tại.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t04__p3` (7 đại diện + 16 mở rộng)

Phân mảnh IPv4 dựa trên 3 trường: `Identification` (giống nhau cho mọi mảnh cùng gói gốc), `Flags` (`DF` = Don't Fragment, `MF` = 1 nếu còn mảnh sau và `MF` = 0 ở mảnh cuối cùng), và `Fragment Offset` (tính bằng đơn vị **8 byte**).

- `[ĐẠI DIỆN]` (id:`174d19d9` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Khi các mảnh IPv4 đi tới máy đích, máy đích dùng bộ trường nào trong header IPv4 để phân biệt mảnh nào thuộc cùng một datagram gốc và xếp lại đúng thứ tự?
  - A. Identification (cùng IP nguồn), Flag MF và Fragment Offset. ✅
  - B. Source Port, Destination Port và Sequence Number.
  - C. TTL, Protocol và Header Checksum.
  - D. Địa chỉ MAC nguồn và cổng Ethernet.
  - *Giải thích:* Đáp án đúng: Đúng: Các mảnh của cùng datagram có cùng Identification và IP nguồn; Fragment Offset cho vị trí dữ liệu, còn MF cho biết đã nhận mảnh cuối hay chưa.
  - `[MỞ RỘNG của 174d19d9]` (id:`9b9cb8c9` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi lắp ráp các mảnh IPv4 tại đích, cặp trường nào gom đúng các mảnh của một datagram và xác định vị trí của từng mảnh?
    - A. `Identification` gom các mảnh cùng datagram; `Fragment Offset` cho vị trí. ✅
    - B. `Identification` cho vị trí từng mảnh; `Fragment Offset` gom cùng datagram.
    - C. `Protocol` gom các mảnh cùng datagram; `Time To Live` cho vị trí.
    - D. `Header Checksum` gom các mảnh cùng datagram; `Total Length` cho vị trí.
    - *Giải thích:* Đáp án đúng: Đúng: Các mảnh thuộc cùng datagram gốc mang cùng giá trị Identification, còn Fragment Offset chỉ vị trí bắt đầu của dữ liệu trong mảnh theo đơn vị $8\text{ byte}$.
  - `[MỞ RỘNG của 174d19d9]` (id:`c82c37c6` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một router nhận datagram IPv4 dài hơn MTU của liên kết ra. Điều kiện nào trong header khiến router không được chia nhỏ datagram này mà phải hủy gói và báo lỗi cho nguồn?
    - A. Cờ MF được đặt bằng 1, cho biết vẫn còn các mảnh tiếp theo phía sau.
    - B. Cờ DF được đặt bằng 0, cho phép router phân mảnh khi cần thiết.
    - C. Cờ DF được đặt bằng 1, cấm router phân mảnh datagram trên đường đi. ✅
    - D. Cờ Reserved được đặt bằng 1, yêu cầu giữ nguyên kích thước gói tin.
    - *Giải thích:* Đáp án đúng: Đúng: DF bằng 1 cấm phân mảnh datagram.
  - `[MỞ RỘNG của 174d19d9]` (id:`d7ff27bd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Khi phân tích header IPv4 của 3 mảnh thuộc cùng một datagram đã bị phân mảnh, dấu hiệu nào cho biết chắc chắn đó là **mảnh cuối cùng**?
    - A. Cờ `MF = 0` và trường `Fragment Offset > 0`. ✅
    - B. Cờ `MF = 1` và trường `Fragment Offset = 0`.
    - C. Cờ `MF = 1` và trường `Fragment Offset > 0`.
    - D. Cờ `MF = 0` và trường `Fragment Offset = 0`.
    - *Giải thích:* Đáp án đúng: Đúng: Không còn mảnh tiếp sau (MF = 0) nhưng đã dịch vị trí so với đầu datagram (Offset > 0).
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:1bfd8ffb` — Trong tiêu đề gói tin IPv4 (`Header IPv4`), cờ phân mảnh (`More Fragments - MF`) mang giá trị bằng bao nhiêu để báo hiệ…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 1bfd8ffb]` `id:e06be736` — Trong header IPv4, cờ DF (Don't Fragment) trong trường Flags được đặt bằng 1. Khi router nhận gói tin này và thấy kích…
- `[ĐẠI DIỆN]` (id:`4f764dd7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Một datagram IPv4 lớn bị router chia thành nhiều mảnh để truyền qua liên kết có MTU nhỏ hơn. Trường nào trong header giúp máy đích nhận biết các mảnh thuộc cùng một datagram ban đầu để ghép lại?
  - A. Fragment Offset, chỉ vị trí dữ liệu của mảnh trong datagram gốc.
  - B. Header Checksum, kiểm tra lỗi riêng cho phần header của từng mảnh.
  - C. Identification, giữ cùng giá trị ở mọi mảnh của một datagram gốc. ✅
  - D. Total Length, cho biết tổng độ dài header và dữ liệu của từng mảnh.
  - *Giải thích:* Đáp án đúng: Đúng: Mọi mảnh của cùng một datagram đều mang cùng giá trị Identification.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:88b096de` — Một gói tin IPv4 có phần dữ liệu (`IP Payload`) dài $1200\text{ bytes}$ bị phân tách tại Router thành 3 mảnh có kích th…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 88b096de]` `id:023e0452` — Một gói tin IPv4 có phần dữ liệu dài 2000 bytes, được router phân tách thành 3 mảnh có kích thước dữ liệu lần lượt là 8…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 88b096de]` `id:872f3efe` — Một gói tin IPv4 có phần dữ liệu dài 1904 bytes, được router phân tách thành 3 mảnh có kích thước dữ liệu lần lượt là 7…
- `[ĐẠI DIỆN]` (id:`9cc4bf68` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Khi một router phải phân mảnh một gói tin IPv4 kích thước lớn thành 3 mảnh nhỏ hơn trên đường đi, thiết bị nào chịu trách nhiệm ghép lại (reassembly) các mảnh thành datagram ban đầu?
  - A. Chỉ máy chủ đích (destination host) thực hiện ghép lại. ✅
  - B. Router kế tiếp ngay sau liên kết có MTU nhỏ.
  - C. Mọi router nằm trên phần đường đi còn lại.
  - D. Switch tầng 2 ở mạng đích.
  - *Giải thích:* Đáp án đúng: Đúng: Trong IPv4, các mảnh được chuyển tiếp độc lập và chỉ được ghép lại tại máy chủ đích, nơi toàn bộ datagram gốc cần được khôi phục.
  - `[MỞ RỘNG của 9cc4bf68]` (id:`39b64ec9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Một router nhận gói tin IPv4 có kích thước lớn hơn MTU của liên kết ra và cờ DF trong header bằng 1. Router sẽ xử lý gói tin này như thế nào?
    - A. Router vẫn phân mảnh gói tin thành các mảnh nhỏ rồi chuyển tiếp qua liên kết ra.
    - B. Router giữ nguyên gói tin, tự tăng MTU của liên kết ra rồi chuyển tiếp gói tin đi.
    - C. Router hủy bỏ gói tin và gửi thông báo ICMP Fragmentation Needed về máy nguồn. ✅
    - D. Router chuyển gói tin xuống switch tầng 2 để switch thực hiện phân mảnh thay thế.
    - *Giải thích:* Đáp án đúng: Đúng: DF = 1 và gói vượt MTU thì router hủy gói, báo ICMP về nguồn.
  - `[MỞ RỘNG của 9cc4bf68]` (id:`3aa80c75` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Tại sao giao thức IPv4 quy định **không** ghép lại các mảnh datagram (reassembly) tại các router trung gian mà dồn việc đó về máy chủ đích?
    - A. Các mảnh có thể đi theo nhiều đường khác nhau và việc lưu đệm ghép mảnh sẽ làm quá tải bộ nhớ, CPU của router. ✅
    - B. Router trung gian hoàn toàn không có khả năng đọc trường `Identification` trong header IPv4.
    - C. Mọi mảnh IPv4 luôn bắt buộc phải đi trên đúng một liên kết nối tiếp duy nhất đến máy đích.
    - D. Ghép mảnh ở router sẽ làm tăng kích thước trường địa chỉ IPv4 từ 32 bit lên 128 bit.
    - *Giải thích:* Đáp án đúng: Đúng: Giữ kiến trúc lõi mạng đơn giản, nhanh và chịu được đường đi động của các mảnh.
- `[ĐẠI DIỆN]` (id:`d2e860b3` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p3`])
  **Câu hỏi:** Một mảnh gói tin IPv4 đến đích có bit cờ `M` (More Fragments) $= 1$ và giá trị `Fragment Offset` $= 0$. Đây là mảnh nào của datagram gốc?
  - A. Mảnh đầu tiên: offset $0$ và `M=1` báo còn mảnh tiếp theo phía sau. ✅
  - B. Mảnh ở giữa: offset $0$ và `M=1` báo còn mảnh tiếp theo phía sau.
  - C. Mảnh cuối cùng: offset $0$ và `M=1` báo không còn mảnh nào phía sau.
  - D. Gói nguyên vẹn: offset $0$ và `M=1` báo gói chưa từng bị phân mảnh.
  - *Giải thích:* Đáp án đúng: Đúng: Offset $=0$ nghĩa là dữ liệu bắt đầu tại byte $0$ của datagram gốc, còn $M=1$ cho biết vẫn còn mảnh phía sau, nên đây là mảnh đầu tiên.
  - `[MỞ RỘNG của d2e860b3]` (id:`40b4bc84` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p3`])
    **Câu hỏi:** Router nhận một mảnh IPv4 có $M=1$ và Fragment Offset $=296$. Nhận định nào đúng về mảnh này?
    - A. Đây là mảnh đầu tiên và còn ít nhất một mảnh phía sau nó.
    - B. Đây là mảnh cuối cùng và không còn mảnh nào phía sau nó.
    - C. Đây là gói nguyên vẹn và chưa từng trải qua phân mảnh nào.
    - D. Đây là mảnh ở giữa và còn ít nhất một mảnh phía sau nó. ✅
    - *Giải thích:* Đáp án đúng: Đúng: offset $>0$ và $M=1$ xác định mảnh ở giữa.
  - `[MỞ RỘNG của d2e860b3]` (id:`e6089d22` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p3`])
    **Câu hỏi:** Một mảnh IPv4 có $M=0$ và Fragment Offset $=185$. Mảnh này ở vị trí nào và dữ liệu của nó bắt đầu tại byte thứ bao nhiêu trong datagram gốc?
    - A. Mảnh đầu tiên, dữ liệu bắt đầu tại byte $0$ của datagram gốc.
    - B. Mảnh ở giữa, dữ liệu bắt đầu tại byte $185$ của datagram gốc.
    - C. Mảnh cuối cùng, dữ liệu bắt đầu tại byte $1480$ của datagram gốc. ✅
    - D. Gói nguyên vẹn, dữ liệu bắt đầu tại byte $1480$ của datagram gốc.
    - *Giải thích:* Đáp án đúng: Đúng: $M=0$, offset $>0$ và $185 \times 8 = 1480$.
- `[ĐẠI DIỆN]` (id:`ed9441eb` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** Một fragment IPv4 có cờ MF = 1. Chỉ từ cờ này, có thể kết luận điều gì?
  - A. Đây chắc chắn là fragment cuối của datagram.
  - B. Datagram chắc chắn chưa từng bị phân mảnh.
  - C. Còn fragment khác phía sau fragment này trong datagram gốc. ✅
  - D. Router không được phép phân mảnh datagram.
  - *Giải thích:* Đáp án đúng: Đúng: MF là viết tắt của More Fragments; $MF=1$ nghĩa là sau fragment này còn ít nhất một fragment khác của cùng datagram gốc.
  - `[MỞ RỘNG của ed9441eb]` (id:`7e0c1680` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một fragment IPv4 có cờ MF = 0 nhưng trường Fragment Offset lớn hơn 0. Chỉ từ hai thông tin này, có thể kết luận điều gì?
    - A. Đây là datagram gốc hoàn chỉnh và chưa từng bị phân mảnh.
    - B. Đây là fragment cuối cùng của một datagram đã bị phân mảnh. ✅
    - C. Đây là fragment đầu tiên của một datagram đã bị phân mảnh.
    - D. Đây là fragment mà router tuyệt đối không được phép chuyển tiếp.
    - *Giải thích:* Đáp án đúng: Đúng vì offset lớn hơn 0 loại trừ vị trí đầu, còn MF = 0 xác nhận không còn fragment phía sau.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của c8dcf822]` `id:10d2b828` — Một mảnh của datagram IPv4 có cờ MF = 1. Điều này cho máy đích biết điều gì về vị trí của mảnh đó trong datagram gốc?
  - `[MỞ RỘNG của b0fae5ea]` (id:`5c6f2dff` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một router nhận datagram IPv4 có cờ MF = 1 và Fragment Offset khác 0. Nhận định nào đúng về datagram này?
    - A. Đây là mảnh đầu tiên và cũng là mảnh duy nhất của datagram gốc
    - B. Đây là mảnh ở giữa, phía sau vẫn còn ít nhất một mảnh nữa ✅
    - C. Đây là mảnh cuối cùng vì Offset khác 0 cho biết đã hết dữ liệu
    - D. Đây là datagram không bị phân mảnh vì MF = 1 cấm việc phân mảnh
    - *Giải thích:* Đáp án đúng: Đúng, MF = 1 nghĩa là còn mảnh sau và Offset khác 0 nghĩa là không phải mảnh đầu.
  - `[MỞ RỘNG của b4120b71]` (id:`839e4ea0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong Header IPv4, trường Identification (16 bit) có vai trò chính nào khi một datagram bị phân mảnh trên đường truyền?
    - A. Xác định giao thức tầng trên để chuyển payload tới TCP, UDP hoặc ICMP tại đích.
    - B. Kiểm tra lỗi riêng phần header để router hủy datagram nếu phần header bị hỏng.
    - C. Định danh datagram gốc để đích nhóm các mảnh thuộc cùng một datagram lại. ✅
    - D. Chỉ vị trí byte đầu của mảnh trong payload gốc theo đơn vị tám byte.
    - *Giải thích:* Đáp án đúng: Đúng: Identification dùng để nhóm các mảnh của cùng một datagram gốc.
  - `[MỞ RỘNG của cde074f1]` (id:`9df1e7ae` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một router phân mảnh một datagram IPv4 thành ba mảnh. Tại máy đích, thông tin nào giúp ghép đúng thứ tự các mảnh và biết mảnh cuối cùng đã đến?
    - A. Identification xác định thứ tự, MF báo vị trí của mảnh, Offset cho biết còn mảnh phía sau.
    - B. TTL xác định thứ tự của mảnh, MF báo vị trí của mảnh, Offset cho biết datagram gốc thuộc luồng nào.
    - C. Identification gom các mảnh cùng datagram, Offset chỉ vị trí dữ liệu, MF = 0 ở mảnh cuối. ✅
    - D. Protocol gom các mảnh cùng datagram, Offset chỉ tổng độ dài dữ liệu, MF = 1 ở mảnh cuối cùng.
    - *Giải thích:* Đáp án đúng: Đúng vì Identification gom các mảnh, Offset xác định vị trí dữ liệu và MF = 0 đánh dấu mảnh cuối.
  - `[MỞ RỘNG của 723fd179]` (id:`a81fb2d4` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p3`])
    **Câu hỏi:** Trong IPv4 header, trường Identification kết hợp với địa chỉ nguồn và địa chỉ đích có vai trò chính nào khi một datagram bị phân mảnh tại router trung gian?
    - A. Chỉ ra giao thức tầng trên để máy đích chuyển payload lên giao thức tương ứng sau khi ghép xong.
    - B. Chỉ ra thời gian sống còn lại để máy đích quyết định hủy datagram khi đã vượt quá số chặng cho phép.
    - C. Nhận diện các mảnh thuộc cùng một datagram gốc để máy đích tập hợp và ghép lại thành dữ liệu ban đầu. ✅
    - D. Chỉ ra cổng ứng dụng đích để máy đích chuyển payload lên đúng tiến trình đang chờ nhận dữ liệu đó.
    - *Giải thích:* Đáp án đúng: Đúng: Identification nhận diện các mảnh của cùng datagram gốc.

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t04__t3` (1 đại diện + 0 mở rộng)

Nhầm rằng các mảnh cùng `Identification` thì dùng chung `Header Checksum`; thực tế `Total Length`, `MF` và `Fragment Offset` khác nhau nên checksum của mỗi mảnh phải tính riêng.

- `[ĐẠI DIỆN]` (id:`4fd6daeb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p5`, `t3`])
  **Câu hỏi:** Khi một router phân mảnh một datagram IPv4, trường nào khác nhau giữa các mảnh sinh ra trong cùng lần phân mảnh đó?
  - A. `Total Length`, cờ `M`, `Fragment Offset` và `TTL` của từng mảnh.
  - B. `Identification`, cờ `M`, `Fragment Offset` và `Header Checksum`.
  - C. `Source IP`, `Destination IP`, `Fragment Offset` và `Header Checksum`.
  - D. `Total Length`, cờ `M`, `Fragment Offset` và `Header Checksum`. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi mảnh có kích thước và vị trí dữ liệu riêng nên Total Length và Fragment Offset khác nhau, cờ M phân biệt mảnh cuối với các mảnh còn tiếp theo. Vì header của từng mảnh đã thay đổi, Header Checksum cũng được tính lại riêng.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t04__p4` (5 đại diện + 7 mở rộng)

Kích thước phần dữ liệu (Payload) của mọi mảnh trước mảnh cuối bắt buộc phải là **bội số của 8 byte** (không vượt quá $\text{MTU} - \text{Header}$).

- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:179574e5` — Một datagram IPv4 có tổng độ dài 3.000 byte (gồm 20 byte IP header và 2.980 byte dữ liệu) đi qua liên kết có MTU = 1.50…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 179574e5]` `id:58bce8ed` — Một datagram IPv4 có tổng độ dài 2600 byte, gồm 20 byte IP header và 2580 byte dữ liệu, đi qua liên kết có MTU = 800 by…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 179574e5]` `id:ad9a1bb6` — Một datagram IPv4 có tổng độ dài 4000 byte, gồm 20 byte IP header và 3980 byte dữ liệu, đi qua liên kết có MTU = 1000 b…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:7eadb4c4` — Một datagram IPv4 dài 1.020 byte (gồm 20 byte header và 1.000 byte payload) đi qua liên kết có MTU = 500 byte. Vì paylo…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7eadb4c4]` `id:1ca54e69` — Một datagram IPv4 có IHL = 6, tức header dài 24 byte, chứa 2.400 byte dữ liệu và cần đi qua liên kết có MTU = 900 byte.…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 7eadb4c4]` `id:1ee2a4f6` — Một router phải phân mảnh datagram IPv4 có header 20 byte và 1.500 byte dữ liệu để gửi qua liên kết MTU = 650 byte. Nếu…
- `[ĐẠI DIỆN]` (id:`be6c9621` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Để tương thích với độ dài trường `Fragment Offset` (tính theo đơn vị khối 8 byte), phần dữ liệu (Payload) của mọi mảnh phân mảnh IPv4 — TRỪ mảnh cuối cùng — bắt buộc phải thỏa mãn điều kiện nào?
  - A. Payload mỗi mảnh, trừ mảnh đầu, phải là bội số của $8$ byte.
  - B. Payload mỗi mảnh, kể cả mảnh cuối, phải là bội số của $8$ byte.
  - C. Payload mỗi mảnh, trừ mảnh cuối, phải là bội số của $4$ byte.
  - D. Payload mỗi mảnh, trừ mảnh cuối, phải là bội số của $8$ byte. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Vì Fragment Offset ghi vị trí byte đầu theo đơn vị $8$ byte, mọi mảnh trước mảnh cuối phải có payload là bội số của $8$ byte.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e0b3fe42` — Một datagram IPv4 có Total Length = 2.000 byte (20 byte header + 1.980 byte payload) đi qua liên kết có MTU = 800 byte.…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e0b3fe42]` `id:5671caac` — Router nhận một datagram IPv4 dài 2.540 byte, trong đó header chiếm 20 byte, rồi phải chuyển tiếp qua liên kết có MTU 7…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e0b3fe42]` `id:66a2efd6` — Một gói IPv4 có Total Length bằng 1.820 byte và header 20 byte được gửi qua đường truyền có MTU 560 byte. Hãy xác định…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:e87a7792` — Một gói tin IPv4 có Header cơ bản $20\text{ byte}$ và phần dữ liệu (Payload) dài $3000\text{ byte}$ (Tổng độ dài $3020\…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của e87a7792]` `id:1070a058` — Một gói tin IPv4 có Header cơ bản $20\text{ byte}$ và phần dữ liệu (Payload) dài $2500\text{ byte}$ đi qua một mạng có…

### `[t4]` Bẫy thi thường gặp — `mmt_ch3_t04__t4` (1 đại diện + 2 mở rộng)

Khi `DF = 1` và gói $>$ MTU, router không tự phân mảnh hay chuyển tiếp nguyên gói mà hủy gói và báo ICMP Fragmentation Needed về **nguồn**, không phải về đích.

- `[ĐẠI DIỆN]` (id:`c8dcf822` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t4`])
  **Câu hỏi:** Cờ `DF` (Don't Fragment) $= 1$ trong tiêu đề gói tin IPv4 mang ý nghĩa gì khi gói tin gặp một liên kết có `MTU` nhỏ hơn kích thước gói tin?
  - A. Không được phân mảnh; router giữ gói chờ MTU tăng rồi chuyển tiếp nguyên vẹn.
  - B. Không được phân mảnh; router hủy gói và gửi ICMP Fragmentation Needed về nguồn. ✅
  - C. Bắt buộc phân mảnh thành các mảnh nhỏ hơn MTU, bất kể giá trị cờ DF hiện tại.
  - D. Không được giảm TTL; router chuyển tiếp nguyên gói qua liên kết có MTU nhỏ hơn.
  - *Giải thích:* Đáp án đúng: Đúng: DF $=1$ cấm phân mảnh, nên gói lớn hơn MTU không thể đi tiếp và bị hủy kèm ICMP Fragmentation Needed báo về nguồn để gửi lại gói nhỏ hơn.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của be6c9621]` (id:`3f119acb` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một router nhận datagram IPv4 có cờ DF = 1 nhưng kích thước datagram vượt quá MTU của liên kết ra. Router phải xử lý như thế nào?
    - A. Chia datagram thành các mảnh nhỏ hơn rồi chuyển tiếp từng mảnh.
    - B. Chuyển tiếp nguyên datagram để router kế tiếp thực hiện phân mảnh.
    - C. Hủy datagram và gửi ICMP thông báo cần giảm kích thước gói tin. ✅
    - D. Xóa cờ DF, giữ nguyên dữ liệu rồi chuyển tiếp toàn bộ datagram.
    - *Giải thích:* Đáp án đúng: Đúng vì router không được phân mảnh khi DF = 1 và phải báo ICMP.
  - `[MỞ RỘNG của 4fd6daeb]` (id:`9234a38c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t4`])
    **Câu hỏi:** Một router nhận datagram IPv4 có cờ DF = 1 nhưng kích thước datagram lớn hơn MTU của liên kết đầu ra. Router phải xử lý thế nào?
    - A. Vẫn phân mảnh datagram thành các mảnh vừa MTU rồi chuyển tiếp các mảnh đó.
    - B. Cắt bỏ phần dữ liệu vượt MTU, giữ nguyên header và chuyển tiếp phần còn lại.
    - C. Hủy datagram và gửi thông báo ICMP Fragmentation Needed về máy nguồn gửi. ✅
    - D. Chuyển datagram sang liên kết khác bất kỳ, kể cả khi MTU vẫn nhỏ hơn nó.
    - *Giải thích:* Đáp án đúng: Đúng, router hủy gói và báo ICMP để nguồn giảm kích thước.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t04__p5` (1 đại diện + 0 mở rộng)

**Header Checksum tính riêng cho từng mảnh:** Trong cùng một lần phân mảnh, mọi mảnh giữ nguyên `Identification`, `TTL` (sau khi router đã giảm 1 cho chặng này), địa chỉ IP nguồn và IP đích; nhưng `Total Length`, cờ `MF` và `Fragment Offset` thay đổi theo từng mảnh nên `Header Checksum` phải được **tính lại riêng cho header của mỗi mảnh**, không sao chép từ gói gốc hay mảnh khác.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:4fd6daeb` — Khi một router phân mảnh một datagram IPv4, trường nào khác nhau giữa các mảnh sinh ra trong cùng lần phân mảnh đó?

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t04__p6` (1 đại diện + 2 mở rộng)

**DF = 1 và gói vượt MTU:** Nếu `DF = 1` mà kích thước gói lớn hơn MTU của liên kết ra, router **không được phân mảnh**, phải **hủy gói** và gửi ICMP **Fragmentation Needed** (Type 3, Code 4, kèm MTU của chặng tiếp theo) về **máy nguồn** để nguồn giảm kích thước gói/segment rồi gửi lại — cơ chế nền của Path MTU Discovery.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:c8dcf822` — Cờ `DF` (Don't Fragment) $= 1$ trong tiêu đề gói tin IPv4 mang ý nghĩa gì khi gói tin gặp một liên kết có `MTU` nhỏ hơn…

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của be6c9621]` `id:3f119acb` — Một router nhận datagram IPv4 có cờ DF = 1 nhưng kích thước datagram vượt quá MTU của liên kết ra. Router phải xử lý nh…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 4fd6daeb]` `id:9234a38c` — Một router nhận datagram IPv4 có cờ DF = 1 nhưng kích thước datagram lớn hơn MTU của liên kết đầu ra. Router phải xử lý…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch3_t04__p7` (1 đại diện + 2 mở rộng)

**Phân mảnh của mảnh (Re-fragmentation — MMT.pdf Hình 5.18–5.19, tr. 200):** Nếu một mảnh đã được cắt trước đó lại đi vào liên kết có MTU nhỏ hơn nữa, router tiếp tục chia nhỏ mảnh đó. Tất cả các mảnh con vẫn giữ nguyên `Identification`, và trường `Fragment Offset` **luôn tính tương đối so với byte 0 của gói dữ liệu gốc ban đầu** (chỉ mảnh cuối cùng của toàn bộ gói gốc mới có `MF = 0`).

- `[ĐẠI DIỆN]` (id:`654b3047` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Một mảnh IPv4 (`Identification = 1234`, `MF = 1`, `Fragment Offset = 175`, payload $1400\text{ byte}$, Header $20\text{ byte}$) tiếp tục đi vào liên kết có MTU nhỏ hơn và bị Router tách thành mảnh con 1 dài $704\text{ byte}$ payload và mảnh con 2 dài $696\text{ byte}$ payload. Giá trị `(Identification, MF, Fragment Offset)` của **mảnh con thứ 2** là bao nhiêu?
  - A. `(1234, 1, 263)` ✅
  - B. `(1234, 0, 263)`
  - C. `(1234, 1, 88)`
  - D. `(1235, 1, 263)`
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf tr. 200 (Re-fragmentation): mọi mảnh con giữ nguyên Identification = 1234; vì mảnh gốc có MF = 1 nên cả hai mảnh con đều giữ MF = 1; Fragment Offset tính theo byte 0 của gói gốc: $175 + 704/8 = 175 + 88 = 263$. | Theo MMT.pdf tr. 200 (Re-fragmentation): mọi mảnh con giữ nguyên Identification = 1234; vì mảnh gốc có MF = 1 nên cả hai mảnh con đều giữ MF = 1; Fragment Offset tính theo byte 0 của gói gốc: $175 + 704/8 = 175…
  - `[MỞ RỘNG của 654b3047]` (id:`5222e7a3` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một mảnh IPv4 (`Identification = 7310`, `MF = 1`, `Fragment Offset = 210`, payload $1600\text{ byte}$, Header $20\text{ byte}$) tiếp tục đi vào liên kết có MTU nhỏ hơn và bị Router tách thành mảnh con 1 dài $800\text{ byte}$ payload và mảnh con 2 dài $800\text{ byte}$ payload. Giá trị `(Identification, MF, Fragment Offset)` của **mảnh con thứ 2** là bao nhiêu?
    - A. `(7310, 0, 310)`
    - B. `(7310, 1, 310)` ✅
    - C. `(7310, 1, 100)`
    - D. `(7311, 1, 310)`
    - *Giải thích:* Đáp án đúng: Đúng vì ID không đổi, $MF=1$ và offset bằng $210+800/8=310$.
  - `[MỞ RỘNG của 654b3047]` (id:`85f8a71f` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một mảnh IPv4 (`Identification = 9054`, `MF = 1`, `Fragment Offset = 215`, payload $1440\text{ byte}$, Header $20\text{ byte}$) tiếp tục đi vào liên kết có MTU nhỏ hơn và bị Router tách thành mảnh con 1 dài $960\text{ byte}$ payload và mảnh con 2 dài $480\text{ byte}$ payload. Giá trị `(Identification, MF, Fragment Offset)` của **mảnh con thứ 2** là bao nhiêu?
    - A. `(9054, 1, 120)`
    - B. `(9055, 1, 335)`
    - C. `(9054, 0, 335)`
    - D. `(9054, 1, 335)` ✅
    - *Giải thích:* Đáp án đúng: Đúng vì ID không đổi, $MF=1$ và offset bằng $215+960/8=335$.

---

## 4.5. IPv6 & chuyển đổi IPv4/IPv6

- **`topic_id`:** `mmt_ch3_t05` · **`topic` (tên chuẩn DB):** `IPv6 & chuyển đổi IPv4/IPv6` · **Blocks:** 10

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t05__f1` (2 đại diện + 7 mở rộng)

| Trường Header IPv6 (40 B cố định) | Byte | Bit | Độ dài |
| --- | --- | --- | --- |
| `Version` (6) / `Traffic Class` / `Flow Label` | Byte 1–4 | 0–3 / 4–11 / 12–31 | 4b / 8b / 20b |
| `Payload Length` | Byte 5–6 | Bit 32–47 | 16 bit |
| **`Next Header`** (giao thức tầng trên/header mở rộng) | **Byte 7** | **Bit 48–55** | **8 bit** |
| `Hop Limit` (tương đương TTL) | Byte 8 | Bit 56–63 | 8 bit |
| `Source IPv6` / `Destination IPv6` | B9–24 / B25–40 | 64–191 / 192–319 | 128 bit mỗi trường |

**Dải IPv6 cần nhớ:** Loopback `::1/128` | Link-local `fe80::/10` | Unique Local `fc00::/7` | Global Unicast `2000::/3` | Multicast `ff00::/8`.

**Hợp nhất IPv6:** `ICMPv4 + IGMP + ARP` $\rightarrow$ **`ICMPv6`** | **3 bit đầu `2000::/3`:** `001` | **IPv6-in-IPv4 Tunnel:** IPv4 `Protocol = 41`.

- `[ĐẠI DIỆN]` (id:`9f27a23c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong 4 byte đầu tiên (bit 0–31) của tiêu đề IPv6 cơ bản, ba trường Version, Traffic Class và Flow Label có độ dài lần lượt bao nhiêu bit?
  - A. 4 bit, 8 bit và 20 bit. ✅
  - B. 4 bit, 4 bit và 24 bit.
  - C. 8 bit, 8 bit và 16 bit.
  - D. 4 bit, 12 bit và 16 bit.
  - *Giải thích:* Đáp án đúng: Đúng: Version chiếm bit 0–3, Traffic Class bit 4–11 và Flow Label bit 12–31, tức lần lượt 4, 8 và 20 bit.
  - `[MỞ RỘNG của 9f27a23c]` (id:`c706f62d` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trong 4 byte tiếp theo (bit 32–63) của tiêu đề IPv6 cơ bản, ba trường Payload Length, Next Header và Hop Limit có độ dài lần lượt bao nhiêu bit?
    - A. 8 bit, 16 bit và 8 bit.
    - B. 8 bit, 8 bit và 16 bit.
    - C. 16 bit, 8 bit và 8 bit. ✅
    - D. 20 bit, 4 bit và 8 bit.
    - *Giải thích:* Đáp án đúng: Đúng vì Payload Length, Next Header và Hop Limit lần lượt dài 16 bit, 8 bit và 8 bit.
- `[ĐẠI DIỆN]` (id:`cedc7895` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
  **Câu hỏi:** Trong hệ thống địa chỉ **IPv6**, tiền tố địa chỉ **`FE80::/10`** và **`FF00::/8`** lần lượt đại diện cho loại địa chỉ nào?
  - A. `FE80::/10`: link-local unicast trong một liên kết; `FF00::/8`: multicast. ✅
  - B. `FE80::/10`: global unicast trên Internet; `FF00::/8`: broadcast trong LAN.
  - C. `FE80::/10`: loopback của máy cục bộ; `FF00::/8`: unspecified khi chưa có IP.
  - D. `FE80::/10`: multicast trong một liên kết; `FF00::/8`: link-local unicast.
  - *Giải thích:* Đáp án đúng: Đúng: $FE80::/10$ là link-local unicast chỉ dùng trong một liên kết, còn $FF00::/8$ là dải multicast của IPv6.
  - `[MỞ RỘNG của cedc7895]` (id:`260ed967` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một giao diện dùng địa chỉ FD00:1::5 cho mạng nội bộ của tổ chức, đồng thời máy dùng địa chỉ ::1 để tự kiểm tra giao thức trên chính nó. Hai địa chỉ này lần lượt thuộc loại nào trong IPv6?
    - A. FD00:1::5 là global unicast; ::1 là unspecified address.
    - B. FD00:1::5 là link-local unicast; ::1 là multicast address.
    - C. FD00:1::5 là unique local unicast; ::1 là loopback address. ✅
    - D. FD00:1::5 là multicast address; ::1 là link-local unicast.
    - *Giải thích:* Đáp án đúng: Đúng: FC00::/7 là unique local unicast và ::1/128 là loopback.
  - `[MỞ RỘNG của cedc7895]` (id:`6a89ca90` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Một máy chủ cần gửi cùng một gói tin IPv6 tới tất cả các nút thuộc một nhóm dịch vụ, thay vì gửi riêng cho từng nút. Địa chỉ đích trong gói tin phải thuộc loại nào?
    - A. Địa chỉ link-local, tiền tố fe80::/10.
    - B. Địa chỉ global unicast, tiền tố 2000::/3.
    - C. Địa chỉ multicast, tiền tố ff00::/8. ✅
    - D. Địa chỉ unique local, tiền tố fc00::/7.
    - *Giải thích:* Đáp án đúng: Đúng, ff00::/8 là tiền tố dành cho địa chỉ multicast IPv6.
  - `[MỞ RỘNG của cedc7895]` (id:`8b259d24` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Địa chỉ IPv6 dạng Link-Local (chỉ có giá trị giao tiếp trong một phân đoạn mạng cục bộ, router không chuyển tiếp ra ngoài) luôn bắt đầu bằng tiền tố nào?
    - A. fe80::/10. ✅
    - B. ff00::/8.
    - C. 2000::/3.
    - D. ::1/128.
    - *Giải thích:* Đáp án đúng: Đúng: fe80::/10 là dải dành riêng cho Link-Local, dùng trong cùng liên kết và không được router chuyển tiếp ra ngoài.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 3acd778a]` (id:`5d6d5d8f` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trường Next Header (8 bit) trong tiêu đề IPv6 nằm ở byte thứ mấy và có vai trò tương đương trường nào trong tiêu đề IPv4?
    - A. Byte thứ 8 (bit 56–63); tương đương trường TTL.
    - B. Byte thứ 5–6 (bit 32–47); tương đương trường Total Length.
    - C. Byte thứ 7 (bit 48–55); tương đương trường Protocol. ✅
    - D. Byte thứ 2–4 (bit 12–31); tương đương trường Identification.
    - *Giải thích:* Đáp án đúng: Đúng: Next Header ở bit 48–55 và đảm nhiệm vai trò nhận diện giao thức kế tiếp như Protocol.
  - `[MỞ RỘNG của 3acd778a]` (id:`8642b999` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`])
    **Câu hỏi:** Trường Hop Limit (8 bit) trong tiêu đề IPv6 nằm ở byte thứ mấy và có vai trò tương đương trường nào trong tiêu đề IPv4?
    - A. Byte thứ 8 (bit 56–63); tương đương trường TTL. ✅
    - B. Byte thứ 7 (bit 48–55); tương đương trường Protocol.
    - C. Byte thứ 9 (bit 64–71); tương đương Header Checksum.
    - D. Byte thứ 5–6 (bit 32–47); tương đương Total Length.
    - *Giải thích:* Đáp án đúng: Đúng: Hop Limit là byte cuối của 8 byte đầu, bit 56–63, giảm dần qua mỗi router như TTL để loại bỏ gói tin lặp vô hạn.
  - `[MỞ RỘNG của 3acd778a]` (id:`a78c54db` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `t2`])
    **Câu hỏi:** Trong tiêu đề cơ bản IPv6 cố định 40 byte, trường Hop Limit (8 bit) nằm tại vị trí byte và bit nào?
    - A. Byte thứ 6 (bit 40–47).
    - B. Byte thứ 7 (bit 48–55).
    - C. Byte thứ 8 (bit 56–63). ✅
    - D. Byte thứ 9 (bit 64–71).
    - *Giải thích:* Đáp án đúng: Đúng, Hop Limit chiếm byte thứ 8, ngay sau Next Header.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t05__p1` (7 đại diện + 7 mở rộng)

IPv6 dùng không gian địa chỉ **128 bit** ($2^{128}$ địa chỉ — 8 nhóm 16-bit viết bằng chữ số Hex ngăn cách bằng dấu `:`) và Header cơ bản cố định **40 byte** (không còn Header Checksum, không còn trường Options nằm cố định trong base header).

- `[ĐẠI DIỆN]` (id:`0e9fb011` · diff:`medium` · type:`calculation` · tier:`tier2` · neo:[`p1`])
  **Câu hỏi:** Một tổ chức được cấp tiền tố IPv6 /48 và chia thành các mạng con /64 cho từng phân đoạn LAN. Số mạng con /64 tối đa tạo được là bao nhiêu?
  - A. 4.096 mạng con, tương ứng 2^12 mạng con từ phần bit còn lại của tiền tố
  - B. 65.536 mạng con, tương ứng 2^16 mạng con từ phần bit còn lại của tiền tố ✅
  - C. 16.384 mạng con, tương ứng 2^14 mạng con từ phần bit còn lại của tiền tố
  - D. 262.144 mạng con, tương ứng 2^18 mạng con từ phần bit còn lại của tiền tố
  - *Giải thích:* Đáp án đúng: Đúng: Từ /48 tới /64 còn 16 bit để đánh số mạng con, tạo được 2^16 = 65.536 mạng con /64. Mỗi mạng con /64 vẫn còn 64 bit cho phần định danh giao diện của máy.
- `[ĐẠI DIỆN]` (id:`1838d8d6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Không gian địa chỉ của giao thức **IPv6** có độ dài cố định bao nhiêu bit, và ưu điểm lớn nhất so với IPv4 là gì?
  - A. `32 bit`, giữ nguyên không gian địa chỉ và đơn giản hóa header cố định.
  - B. `64 bit`, mở rộng không gian địa chỉ và giữ nguyên header IPv4.
  - C. `256 bit`, mở rộng không gian địa chỉ và bắt buộc dùng NAT cho mọi gói.
  - D. `128 bit`, mở rộng không gian địa chỉ và đơn giản hóa header cố định. ✅
  - *Giải thích:* Đáp án đúng: IPv6 dùng địa chỉ $128$ bit, tạo $2^{128}$ địa chỉ, đồng thời có base header cố định $40$ byte đơn giản hơn IPv4.
  - `[MỞ RỘNG của 1838d8d6]` (id:`0a4d4cc6` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong header cơ bản IPv6, trường 8 bit nào cho biết loại header mở rộng hoặc giao thức tầng trên tiếp theo, tương đương trường Protocol của IPv4?
    - A. Traffic Class, dùng đánh dấu mức ưu tiên xử lý gói tin.
    - B. Flow Label, dùng nhận diện luồng dữ liệu của nguồn gửi.
    - C. Next Header, dùng chỉ loại header hoặc giao thức tiếp theo. ✅
    - D. Hop Limit, dùng giới hạn số router gói tin được đi qua.
    - *Giải thích:* Đáp án đúng: Next Header xác định header hoặc giao thức nằm ngay sau header IPv6.
- `[ĐẠI DIỆN]` (id:`3acd778a` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Trong Header cố định 40 byte của gói tin **IPv6**, hai trường `Next Header` và `Hop Limit` (mỗi trường 8 bit) nằm lần lượt ở byte thứ mấy?
  - A. Byte 5 và byte 6.
  - B. Byte 7 (bit 48–55) và byte 8 (bit 56–63). ✅
  - C. Byte 9 và byte 10.
  - D. Byte 17 và byte 18.
  - *Giải thích:* Đáp án đúng: Đúng: Sau 4 byte đầu (Ver+TC+Flow Label) và 2 byte Payload Length (B5–6), Next Header nằm ở byte 7 (bit 48–55) và Hop Limit nằm ở byte 8 (bit 56–63).
  - `[MỞ RỘNG của 3acd778a]` (id:`514ec56b` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong Header cố định 40 byte của gói tin IPv6, trường Destination Address (128 bit) chiếm các byte và khoảng bit nào, nếu đánh số byte từ 1 và bit từ 0?
    - A. Byte 8–23 (bit 64–191).
    - B. Byte 9–24 (bit 64–191).
    - C. Byte 25–40 (bit 192–319). ✅
    - D. Byte 24–39 (bit 184–311).
    - *Giải thích:* Đáp án đúng: Đúng: 24 byte đứng trước nên Destination Address chiếm byte 25–40.
- `[ĐẠI DIỆN]` (id:`671c0d64` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Một địa chỉ IPv6 có độ dài bao nhiêu bit và thường được viết dưới dạng nào?
  - A. 128 bit, viết thành 8 nhóm hệ thập lục phân (hex) cách nhau bởi dấu hai chấm (:). ✅
  - B. 32 bit, viết thành 4 nhóm thập phân cách nhau bởi dấu chấm (.).
  - C. 48 bit, viết thành 6 nhóm thập lục phân cách nhau bởi dấu hai chấm (:).
  - D. 64 bit, viết thành 4 nhóm nhị phân.
  - *Giải thích:* Đáp án đúng: Đúng: IPv6 dùng $128$ bit, biểu diễn thành 8 nhóm hex $16$ bit ngăn cách bằng dấu hai chấm.
  - `[MỞ RỘNG của 671c0d64]` (id:`2210d38c` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong một địa chỉ IPv6, ký hiệu “::” có vai trò gì và được phép xuất hiện tối đa bao nhiêu lần?
    - A. Đánh dấu phần tiền tố mạng và chỉ xuất hiện tối đa một lần ở đầu địa chỉ.
    - B. Thay thế một nhóm hex bất kỳ khác 0 và được xuất hiện tối đa hai lần.
    - C. Thay thế một hoặc nhiều nhóm 0000 liên tiếp và chỉ xuất hiện tối đa một lần. ✅
    - D. Đánh dấu phần định danh giao diện và được xuất hiện tối đa hai lần ở cuối.
    - *Giải thích:* Đáp án đúng: Đúng: “::” nén các nhóm 0000 liên tiếp và chỉ được xuất hiện tối đa một lần.
  - `[MỞ RỘNG của 671c0d64]` (id:`4e50de0b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một quản trị viên rút gọn địa chỉ 2001:0db8:0000:0000:0000:ff00:0042:8329 theo quy tắc biểu diễn chuẩn của IPv6. Dạng rút gọn đúng là gì?
    - A. 2001:db8::ff00::42:8329
    - B. 2001:db8::ff:42:8329
    - C. 2001:db8::ff00:42:8329 ✅
    - D. 2001.db8..ff00.42.8329
    - *Giải thích:* Đáp án đúng: Đúng vì :: thay ba nhóm 0000 liên tiếp và các số 0 dẫn đầu đã được bỏ đúng quy tắc.
- `[ĐẠI DIỆN]` (id:`b9a29169` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p3`])
  **Câu hỏi:** Một trong những cải tiến quan trọng của tiêu đề (Header) **IPv6** so với IPv4 giúp Router chuyển tiếp gói tin nhanh hơn là gì?
  - A. Header chính cố định $20$ byte, giữ checksum, router phân mảnh, tùy chọn nằm trong header chính.
  - B. Header chính cố định $40$ byte, giữ checksum, router phân mảnh, tùy chọn nằm ở extension header.
  - C. Header chính cố định $40$ byte, bỏ checksum, router không phân mảnh, tùy chọn nằm ở extension header. ✅
  - D. Header chính thay đổi độ dài, bỏ checksum, nguồn không phân mảnh, tùy chọn nằm trong header chính.
  - *Giải thích:* Đáp án đúng: Đúng: Header cơ bản IPv6 cố định 40 byte, không có Header Checksum, router không phân mảnh và các tùy chọn được chuyển sang extension header nên việc xử lý tại router đơn giản hơn.
  - `[MỞ RỘNG của b9a29169]` (id:`1d46c70b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p1`, `p3`])
    **Câu hỏi:** Khác biệt đúng về trường độ dài trong header chính IPv6 so với IPv4 là gì?
    - A. Payload Length 16 bit tính cả header chính 40 byte và mọi extension header phía sau.
    - B. Payload Length 16 bit chỉ tính phần sau header chính, gồm extension header và dữ liệu. ✅
    - C. Total Length 16 bit chỉ tính phần sau header chính, gồm extension header và dữ liệu.
    - D. Payload Length 32 bit chỉ tính phần sau header chính, gồm extension header và dữ liệu.
    - *Giải thích:* Đáp án đúng: Đúng vì Payload Length 16 bit chỉ tính phần tải sau header chính.
- `[ĐẠI DIỆN]` (id:`ca099176` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** So với header IPv4, header cơ bản của IPv6 đã loại bỏ trường nào để router xử lý gói tin nhanh hơn (để việc kiểm tra lỗi cho tầng liên kết và tầng giao vận)?
  - A. Header Checksum (tổng kiểm tra header). ✅
  - B. Source Address (địa chỉ nguồn).
  - C. Destination Address (địa chỉ đích).
  - D. Next Header (giao thức tầng trên).
  - *Giải thích:* Đáp án đúng: Đúng: IPv6 bỏ Header Checksum nên router không phải tính lại tổng kiểm tra mỗi khi giảm Hop Limit; việc phát hiện lỗi được giao cho tầng liên kết và tầng giao vận.
  - `[MỞ RỘNG của ca099176]` (id:`ea804091` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Trong header cơ bản 40 byte của IPv6, trường Flow Label dài 20 bit được bổ sung nhằm mục đích chính nào sau đây?
    - A. Ghi tổng kiểm tra header để router phát hiện lỗi trên từng chặng truyền.
    - B. Chỉ định địa chỉ đích tiếp theo mà router phải chuyển gói tin tới nơi.
    - C. Đánh dấu các gói thuộc cùng một luồng để router xử lý QoS nhất quán. ✅
    - D. Xác định số chặng tối đa còn lại trước khi gói tin bị router loại bỏ.
    - *Giải thích:* Đáp án đúng: Đúng, Flow Label nhận diện luồng để hỗ trợ xử lý QoS.
- `[ĐẠI DIỆN]` (id:`eb3e5a79` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
  **Câu hỏi:** Áp dụng đúng quy tắc rút gọn địa chỉ IPv6 (bỏ số 0 ở đầu mỗi nhóm và thay chuỗi nhóm 0 liên tiếp dài nhất bằng `::` duy nhất 1 lần), địa chỉ `2001:0db8:0000:0000:0000:0000:0001:00ab` rút gọn thành gì?
  - A. `2001:db8::1:ab`. ✅
  - B. `2001:db8::0:1:ab`.
  - C. `2001:db8::1::ab`.
  - D. `2001:0db8::1:ab`.
  - *Giải thích:* Đáp án đúng: Đúng: Bỏ 0 đầu: 0db8→db8, 0001→1, 00ab→ab; gộp cả 4 nhóm 0000 liên tiếp thành :: ⇒ 2001:db8::1:ab.
  - `[MỞ RỘNG của eb3e5a79]` (id:`8a795aac` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Áp dụng đúng quy tắc rút gọn địa chỉ IPv6 (bỏ số 0 ở đầu mỗi nhóm và thay chuỗi nhóm 0 liên tiếp dài nhất bằng :: duy nhất 1 lần), địa chỉ 2001:0db8:85a3:0000:0000:8a2e:0370:7334 rút gọn thành gì?
    - A. 2001:0db8:85a3::8a2e:370:7334 .
    - B. 2001:db8:85a3::8a2e:370::7334 .
    - C. 2001:db8:85a3::8a2e:370:7334 . ✅
    - D. 2001:db8:85a3::0:8a2e:370:7334 .
    - *Giải thích:* Đáp án đúng: Đúng vì đã bỏ các số 0 ở đầu và thay hai nhóm 0000 liên tiếp bằng ::.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t05__t1` (2 đại diện + 2 mở rộng)

Dùng `::` hai lần trong cùng một địa chỉ IPv6 là SAI cú pháp (không xác định được mỗi chỗ rút gọn bao nhiêu nhóm 0).

- `[ĐẠI DIỆN]` (id:`0d8fe0d4` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Trong quy tắc viết tắt địa chỉ IPv6, ký hiệu hai dấu hai chấm liên tiếp (::) có ý nghĩa gì và được phép xuất hiện tối đa bao nhiêu lần trong một địa chỉ?
  - A. Thay thế một dãy các nhóm số 0 liên tiếp; chỉ được xuất hiện tối đa 1 lần. ✅
  - B. Thay thế một dãy các nhóm số F liên tiếp; được dùng không giới hạn số lần.
  - C. Ngăn cách phần địa chỉ IPv6 và số cổng TCP; dùng tối đa 2 lần.
  - D. Thay thế cho subnet mask /24 của IPv4.
  - *Giải thích:* Đáp án đúng: $::$ nén một dãy liên tiếp các nhóm $0000$ và chỉ được dùng một lần để khi bung ra vẫn xác định duy nhất đủ 8 nhóm 16-bit.
  - `[MỞ RỘNG của 0d8fe0d4]` (id:`828533a8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Khi viết địa chỉ IPv6 2001:0db8:00a0:0000:0000:ff00:0042:8329, cách rút gọn các số 0 ở đầu mỗi nhóm 16 bit nào sau đây là đúng?
    - A. 2001:db80:a00:0:0:ff:420:8329
    - B. 2001:db8:a:0:0:ff00:42:8329
    - C. 2001:db8:a0:0:0:ff00:42:8329 ✅
    - D. 2001:db8:a0:0:0:ff00:42:83290
    - *Giải thích:* Đáp án đúng: Đúng vì chỉ bỏ các số 0 ở đầu mỗi nhóm, giữ nguyên giá trị của từng nhóm 16 bit.
- `[ĐẠI DIỆN]` (id:`9d96bd0f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Rút gọn đúng chuẩn nhất địa chỉ IPv6 `2001:0db8:0000:0000:0000:ff00:0042:8329` thu được kết quả nào?
  - A. 2001:db8::ff00:42:8329. ✅
  - B. 2001:db8:0:0:0:ff:42:8329.
  - C. 2001::db8::ff00:42:8329.
  - D. 2001:db8::ff:42:8329.
  - *Giải thích:* Đáp án đúng: Đúng: Bỏ số 0 dẫn đầu thành db8 và 42, giữ nguyên ff00, đồng thời nén ba nhóm 0000 liên tiếp thành :: duy nhất.
  - `[MỞ RỘNG của 9d96bd0f]` (id:`5770b3c3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Địa chỉ IPv6 fe80:0000:0000:0000:02a1:0000:0000:00c5 khi viết ở dạng rút gọn chuẩn nhất (canonical) là địa chỉ nào?
    - A. fe80:0:0:0:2a1::c5.
    - B. fe80::2a1::c5.
    - C. fe80::2a1:0:0:c5. ✅
    - D. fe80::02a1:0:0:00c5.
    - *Giải thích:* Đáp án đúng: Đúng vì đã bỏ số 0 đầu nhóm và dùng :: một lần cho dãy 0 liên tiếp dài nhất.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t05__p2` (3 đại diện + 3 mở rộng)

Quy tắc rút gọn địa chỉ IPv6: (1) Bỏ các số 0 đứng đầu trong mỗi nhóm 4 ký tự hex, (2) Thay một dãy liên tiếp các nhóm toàn 0 bằng `::` (**chỉ được dùng tối đa 1 lần** trong toàn địa chỉ để tránh nhập nhằng).

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:0d8fe0d4` — Trong quy tắc viết tắt địa chỉ IPv6, ký hiệu hai dấu hai chấm liên tiếp (::) có ý nghĩa gì và được phép xuất hiện tối đ…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 0d8fe0d4]` `id:828533a8` — Khi viết địa chỉ IPv6 2001:0db8:00a0:0000:0000:ff00:0042:8329, cách rút gọn các số 0 ở đầu mỗi nhóm 16 bit nào sau đây…
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:9d96bd0f` — Rút gọn đúng chuẩn nhất địa chỉ IPv6 `2001:0db8:0000:0000:0000:ff00:0042:8329` thu được kết quả nào?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 9d96bd0f]` `id:5770b3c3` — Địa chỉ IPv6 fe80:0000:0000:0000:02a1:0000:0000:00c5 khi viết ở dạng rút gọn chuẩn nhất (canonical) là địa chỉ nào?
- `[ĐẠI DIỆN]` (id:`aec2afa7` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`])
  **Câu hỏi:** Khi bung đầy đủ (expand) địa chỉ IPv6 viết rút gọn `0:15::1:12:1213` về dạng chuẩn 8 khối 4 ký tự hex, kết quả chính xác là gì?
  - A. `0000:0015:0000:0000:0000:0001:0012:1213` ✅
  - B. `0000:0015:0000:0000:0000:0000:0001:0012:1213`
  - C. `0000:1500:0000:0000:0000:1000:1200:1213`
  - D. `0000:0015:0000:0000:0001:0012:1213`
  - *Giải thích:* Đáp án đúng: Đúng: Hai phía của :: có tổng cộng 5 khối nên :: thay cho $8-5=3$ khối 0000; các khối còn lại được đệm số 0 ở phía trái để đủ 4 ký tự hex.
  - `[MỞ RỘNG của aec2afa7]` (id:`5757cf5a` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p2`])
    **Câu hỏi:** Khi bung đầy đủ (expand) địa chỉ IPv6 viết rút gọn 20:1a::2:300:4d5e về dạng chuẩn 8 khối 4 ký tự hex, kết quả chính xác là gì?
    - A. 2000:1a00:0000:0000:0000:2000:3000:4d5e
    - B. 0020:001a:0000:0000:0002:0300:4d5e:0000
    - C. 0020:001a:0000:0000:0000:0002:0300:4d5e ✅
    - D. 0020:001a:0000:0000:0000:0002:0030:4d5e
    - *Giải thích:* Đáp án đúng: Đúng: :: thay 3 khối 0000 và mọi khối đều được đệm 0 ở phía trái.

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t05__t2` (0 đại diện + 1 mở rộng)

Nhầm vị trí trường `Next Header` của IPv6 với `Protocol` của IPv4: trong IPv6 `Next Header` nằm ở **byte thứ 7 (bit 48–55)**, còn trong IPv4 `Protocol` nằm ở **byte thứ 10 (bit 72–79)**.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 3acd778a]` `id:a78c54db` — Trong tiêu đề cơ bản IPv6 cố định 40 byte, trường Hop Limit (8 bit) nằm tại vị trí byte và bit nào?

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t05__p3` (2 đại diện + 1 mở rộng)

Khác biệt lớn so với IPv4: IPv6 **không có Broadcast** (thay bằng Multicast/Anycast), Router trung gian **không phân mảnh** (chỉ máy nguồn phân mảnh bằng Path MTU Discovery), dùng NDP (ICMPv6) thay cho ARP.

- `[ĐẠI DIỆN]` (id:`8e625025` · diff:`medium` · type:`scenario_cli` · tier:`tier2` · neo:[`p3`])
  **Câu hỏi:** Một gói IPv6 lớn đi qua liên kết có MTU nhỏ hơn kích thước gói. Router trung gian xử lý thế nào theo chuẩn IPv6?
  - A. Hủy gói và gửi ICMPv6 Packet Too Big kèm MTU của liên kết về cho máy nguồn ✅
  - B. Phân mảnh gói thành các mảnh nhỏ hơn rồi để máy đích ghép lại như trong IPv4
  - C. Đệm gói lại, nén phần tải dữ liệu xuống vừa MTU rồi chuyển tiếp tới máy đích
  - D. Chuyển gói sang đường hầm IPv4 để các router IPv4 phân mảnh thay cho nó
  - *Giải thích:* Đáp án đúng: Đúng: Router IPv6 không phân mảnh gói chuyển tiếp. Khi gói vượt MTU của liên kết ra, router hủy gói và gửi ICMPv6 Packet Too Big chứa MTU đó; máy nguồn dùng thông tin này (PMTUD) để gửi lại gói nhỏ hơn hoặc tự phân mảnh ở nguồn.
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:b9a29169` — Một trong những cải tiến quan trọng của tiêu đề (Header) **IPv6** so với IPv4 giúp Router chuyển tiếp gói tin nhanh hơn…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của b9a29169]` `id:1d46c70b` — Khác biệt đúng về trường độ dài trong header chính IPv6 so với IPv4 là gì?

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t05__t3` (1 đại diện + 1 mở rộng)

Nhầm Anycast với Multicast: Anycast gán cho nhiều nút nhưng chỉ một nút nhận gói; Multicast gửi tới tất cả thành viên nhóm. “Gần nhất” trong Anycast được xác định bởi định tuyến, không nhất thiết là gần nhất về địa lý.

- `[ĐẠI DIỆN]` (id:`07ddb845` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
  **Câu hỏi:** Một địa chỉ IPv6 được gán cho nhiều máy chủ, nhưng mỗi gói gửi đến địa chỉ đó chỉ được chuyển tới một máy chủ phù hợp nhất theo định tuyến. Đó là kiểu địa chỉ nào?
  - A. Loopback.
  - B. Broadcast.
  - C. Multicast.
  - D. Anycast. ✅
  - *Giải thích:* Đáp án đúng: Anycast gán cùng một địa chỉ cho nhiều nút, nhưng định tuyến chỉ chuyển mỗi gói tới nút gần nhất hoặc phù hợp nhất.
  - `[MỞ RỘNG của 07ddb845]` (id:`a1b9f0c8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p5`, `t3`])
    **Câu hỏi:** Một dịch vụ DNS toàn cầu công bố cùng một địa chỉ IPv6 tại nhiều trung tâm dữ liệu; mỗi truy vấn chỉ được định tuyến tới một máy chủ gần nhất, không tới tất cả. Đây là kiểu địa chỉ nào?
    - A. Địa chỉ multicast cho nhóm máy nhận
    - B. Địa chỉ loopback cho chính máy gửi
    - C. Địa chỉ anycast cho máy gần nhất ✅
    - D. Địa chỉ broadcast cho toàn bộ mạng
    - *Giải thích:* Đáp án đúng: Đúng: anycast dùng chung địa chỉ và định tuyến chọn một máy gần nhất.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t05__p4` (4 đại diện + 6 mở rộng)

3 kỹ thuật chuyển đổi IPv4 → IPv6: Dual-Stack (chạy song song cả 2 ngăn xếp), Tunneling (đóng gói gói IPv6 bên trong gói IPv4 để đi qua hạ tầng IPv4), Translation (dịch tiêu đề IPv6/IPv4).

- `[ĐẠI DIỆN]` (id:`3f4c113d` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Ba chiến lược chuyển tiếp chính từ IPv4 sang IPv6 là gì?
  - A. Dual stack, tunneling (đường hầm) và subnetting (chia mạng con).
  - B. Dual stack, tunneling (đường hầm) và header translation (dịch tiêu đề). ✅
  - C. Tunneling (đường hầm), header translation (dịch tiêu đề) và NAT overload.
  - D. Header translation (dịch tiêu đề), dual stack và route summarization.
  - *Giải thích:* Đáp án đúng: Dual stack chạy song song hai ngăn xếp, tunneling đóng gói IPv6 trong IPv4, còn header translation dịch giữa hai dạng tiêu đề.
  - `[MỞ RỘNG của 3f4c113d]` (id:`88b259ba` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong giai đoạn chuyển tiếp, một gateway đặt giữa mạng chỉ dùng IPv6 và máy chủ chỉ dùng IPv4 tạo tiêu đề IPv4 mới từ thông tin trong tiêu đề IPv6 để gói tin đi tiếp được, và làm ngược lại cho chiều về. Cơ chế này thuộc chiến lược chuyển tiếp nào?
    - A. Dual stack – nút mạng hỗ trợ đồng thời hai chồng giao thức.
    - B. Tunneling – gói tin được đóng gói lồng trong giao thức khác.
    - C. Header translation – tiêu đề gói tin được dịch sang dạng khác. ✅
    - D. Route summarization – nhiều tuyến được gộp thành tuyến chung.
    - *Giải thích:* Đáp án đúng: Đúng vì gateway dịch tiêu đề giữa hai phiên bản IP để hai mạng khác phiên bản trao đổi được.
- `[ĐẠI DIỆN]` (id:`493ecdf6` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Trong 3 chiến lược chuyển đổi từ IPv4 sang IPv6, khi một máy chỉ cài IPv6 cần giao tiếp với một máy chỉ cài IPv4 (và không thể dùng Tunneling), chiến lược **Header Translation** hoạt động như thế nào?
  - A. Nút gửi đóng gói gói IPv6 trong payload IPv4 và nút nhận mở gói để lấy lại IPv6 nguyên vẹn.
  - B. Mọi nút chạy song song IPv4 và IPv6, chọn ngăn xếp phù hợp với phiên bản của nút đối diện.
  - C. Router cắt 96 bit đầu của địa chỉ IPv6, giữ 32 bit cuối làm địa chỉ IPv4 của gói chuyển tiếp.
  - D. Router biên dịch header IPv6 sang IPv4 và ngược lại, kèm ánh xạ địa chỉ để hai nút hiểu nhau. ✅
  - *Giải thích:* Đáp án đúng: Đúng: thiết bị biên dịch header IPv6 thành IPv4 và ngược lại, đồng thời ánh xạ địa chỉ để nút IPv6-only và IPv4-only giao tiếp được với nhau.
  - `[MỞ RỘNG của 493ecdf6]` (id:`78aefb7c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Hai mạng IPv6 bị ngăn cách bởi một mạng lõi chỉ hỗ trợ IPv4. Khi dùng chiến lược Tunneling, gói tin được xử lý như thế nào tại các router biên của đường hầm?
    - A. Router biên chuyển đổi toàn bộ header IPv6 thành header IPv4, đồng thời ánh xạ địa chỉ nguồn và đích tương ứng.
    - B. Router biên đóng gói nguyên vẹn gói IPv6 vào payload của gói IPv4, router biên phía xa tháo vỏ để khôi phục gói gốc. ✅
    - C. Mỗi máy đầu cuối cài đồng thời hai ngăn xếp IPv4 và IPv6, rồi tự chọn phiên bản phù hợp với máy đối diện.
    - D. Router biên cắt bỏ 96 bit đầu của địa chỉ IPv6, dùng 32 bit còn lại làm địa chỉ IPv4 cho gói tin chuyển tiếp.
    - *Giải thích:* Đáp án đúng: Đúng: gói IPv6 trở thành payload của gói IPv4 trong suốt đoạn đường hầm.
- `[ĐẠI DIỆN]` (id:`c94f1c42` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Kỹ thuật chuyển đổi IPv4 sang IPv6 nào cho phép các thiết bị hỗ trợ đồng thời cả ngăn xếp IPv4 và IPv6 trên cùng giao diện mạng?
  - A. Dual-stack (Ngăn xếp kép). ✅
  - B. NAT tĩnh.
  - C. Broadcast ARP.
  - D. Bit stuffing.
  - *Giải thích:* Đáp án đúng: Đúng: Dual-stack cài đặt và vận hành song song cả hai ngăn xếp giao thức, cho phép thiết bị giao tiếp bằng IPv4 hoặc IPv6 tùy theo đích đến.
  - `[MỞ RỘNG của c94f1c42]` (id:`cd31d19a` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Hai đảo mạng IPv6 bị tách bởi hạ tầng trung gian chỉ hỗ trợ IPv4. Để gói IPv6 đi qua đoạn trung gian này và đến đúng mạng đích IPv6 mà không bị dịch địa chỉ, cần dùng kỹ thuật nào?
    - A. NAT64/DNS64: dịch header và địa chỉ IPv6 thành IPv4 để giao tiếp với máy IPv4
    - B. Dual-stack: chỉ cài đồng thời IPv4 và IPv6 trên hai máy đầu cuối của hai đảo mạng
    - C. Tunneling: đóng gói toàn bộ gói IPv6 bên trong một gói IPv4 để truyền qua đoạn trung gian ✅
    - D. Anycast: gán cùng một địa chỉ IPv6 cho nhiều máy để router chọn máy đích gần nhất
    - *Giải thích:* Đáp án đúng: Đúng: gói IPv6 được bọc trong IPv4 ở đầu đường hầm và tháo bọc ở cuối đường hầm.
- `[ĐẠI DIỆN]` (id:`e4cafcab` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Đường hầm IPv6-trong-IPv4 trực tiếp (6in4) chuyển gói IPv6 qua hạ tầng chỉ có IPv4 bằng cách nào?
  - A. Đóng gói gói IPv4 làm payload của gói IPv6 (Protocol 41), mở gói ở đầu ra đường hầm.
  - B. Dịch header IPv6 thành header IPv4 tại biên, rồi dịch ngược lại ở phía bên kia.
  - C. Đóng gói gói IPv6 làm payload của gói IPv4 (Protocol 41), mở gói ở đầu ra đường hầm. ✅
  - D. Chạy song song IPv4 và IPv6 trên mọi nút, chọn phiên bản phù hợp cho từng gói.
  - *Giải thích:* Đáp án đúng: Đúng: 6in4 đóng gói toàn bộ gói IPv6 làm payload của gói IPv4 với Protocol $41$, đầu ra đường hầm gỡ header IPv4 để khôi phục gói IPv6.
  - `[MỞ RỘNG của e4cafcab]` (id:`750df12e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Khi đóng gói một gói tin IPv6 vào bên trong phần dữ liệu của một gói tin IPv4 để đi xuyên qua vùng mạng lõi chỉ hỗ trợ IPv4, kỹ thuật đó gọi là gì?
    - A. Tunneling (Tạo đường hầm). ✅
    - B. VLSM.
    - C. DHCP Relay.
    - D. Fragmentation.
    - *Giải thích:* Đáp án đúng: Đúng: Tunneling bọc toàn bộ gói IPv6 làm payload của gói IPv4 để qua hạ tầng IPv4, rồi tháo bọc ở đầu bên kia đường hầm.
  - `[MỞ RỘNG của e4cafcab]` (id:`8e54b4b3` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Một mạng nội bộ chỉ dùng IPv6 cần truy cập máy chủ bên ngoài chỉ có địa chỉ IPv4, và không có đầu cuối đường hầm IPv6 ở phía máy chủ. Cơ chế nào phù hợp nhất tại biên mạng?
    - A. Chạy dual-stack trên các nút IPv6 để tự chọn IPv4 khi đích chỉ hỗ trợ IPv4.
    - B. Đóng gói gói IPv6 trong gói IPv4 bằng Protocol 41, mở gói tại đầu ra đường hầm.
    - C. Dùng NAT64 cùng DNS64 để dịch địa chỉ và header giữa IPv6 với IPv4 tại biên. ✅
    - D. Nhúng địa chỉ IPv4 vào 32 bit cuối của địa chỉ IPv6 rồi gửi gói như IPv6 thường.
    - *Giải thích:* Đáp án đúng: Đúng: NAT64/DNS64 là cơ chế dịch (translation) cho phép nút IPv6 giao tiếp với máy chủ IPv4.
  - `[MỞ RỘNG của e4cafcab]` (id:`beaa9068` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Một router biên đóng gói trực tiếp gói IPv6 vào phần dữ liệu của gói IPv4 để truyền qua mạng lõi IPv4. Trường Protocol trong header IPv4 bên ngoài cần mang giá trị nào để router cuối đường hầm nhận biết payload là gói IPv6?
    - A. Giá trị 6, chỉ segment TCP ở bên trong.
    - B. Giá trị 17, chỉ datagram UDP ở bên trong.
    - C. Giá trị 41, chỉ gói IPv6 ở bên trong. ✅
    - D. Giá trị 1, chỉ thông điệp ICMP ở bên trong.
    - *Giải thích:* Đáp án đúng: Đúng. Giá trị 41 là mã giao thức dành cho đóng gói IPv6 trong IPv4.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t05__p5` (1 đại diện + 1 mở rộng)

**Anycast:** Một địa chỉ Anycast được gán cho **nhiều nút hoặc giao diện** cùng cung cấp một dịch vụ, nhưng mỗi gói tin chỉ được định tuyến tới **một nút phù hợp nhất** theo metric/topology mạng (thường gọi là nút “gần nhất” theo định tuyến). Khác với **Multicast**, nơi gói tin được nhân bản và gửi tới **mọi thành viên** của nhóm, Anycast chỉ chọn **một** đích trong số các nút mang cùng địa chỉ. Địa chỉ Anycast không có tiền tố riêng như Multicast `ff00::/8`; về cú pháp, nó trông giống địa chỉ Unicast.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:07ddb845` — Một địa chỉ IPv6 được gán cho nhiều máy chủ, nhưng mỗi gói gửi đến địa chỉ đó chỉ được chuyển tới một máy chủ phù hợp n…
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 07ddb845]` `id:a1b9f0c8` — Một dịch vụ DNS toàn cầu công bố cùng một địa chỉ IPv6 tại nhiều trung tâm dữ liệu; mỗi truy vấn chỉ được định tuyến tớ…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t05__p6` (1 đại diện + 0 mở rộng)

**Hợp nhất giao thức phụ trợ & Tunneling IPv6 (MMT.pdf tr. 191–192, Câu 9–10 tr. 233):** Tầng mạng IPv4 có 3 giao thức phụ trợ gồm **ICMPv4** (báo lỗi/chẩn đoán), **IGMP** (quản lý nhóm Multicast) và **ARP** (phân giải IP $\rightarrow$ MAC); sang IPv6, cả 3 chức năng này được gộp/thay thế bởi một giao thức duy nhất là **ICMPv6**. Địa chỉ IPv6 Global Unicast (`2000::/3`) luôn có **3 bit đầu tiên là `001`**. Khi dùng kỹ thuật **Tunneling** đóng gói gói IPv6 bên trong gói IPv4, trường `Protocol` của Header IPv4 bọc ngoài mang giá trị **`41`**.

- `[ĐẠI DIỆN]` (id:`6ddfa817` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p6`])
  **Câu hỏi:** Trong IPv6, ba giao thức phụ trợ nào của IPv4 được hợp nhất vào `ICMPv6`, 3 bit đầu của `2000::/3` là gì, và IPv4 bọc gói IPv6 (Tunneling) dùng giá trị `Protocol` nào?
  - A. ICMPv4 + IGMP + ARP; 3 bit đầu 001; Protocol = 41 ✅
  - B. TCP + UDP + ARP; 3 bit đầu 111; Protocol = 17
  - C. OSPF + RIP + BGP; 3 bit đầu 010; Protocol = 89
  - D. DNS + DHCP + ICMPv4; 3 bit đầu 100; Protocol = 6
  - *Giải thích:* Theo Chương 5 **MMT.pdf**: `ICMPv6` hợp nhất `ICMPv4 + IGMP + ARP`; `2000::/3` có hex đầu là `2 (0010)` nên 3 bit đầu là `001`; đóng gói IPv6 trong IPv4 (Tunneling) có trường IPv4 `Protocol = 41`.

---

## 4.6. Định tuyến & chuyển tiếp

- **`topic_id`:** `mmt_ch3_t06` · **`topic` (tên chuẩn DB):** `Định tuyến & chuyển tiếp` · **Blocks:** 25

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t06__f1` (3 đại diện + 1 mở rộng)

| Giao thức | Thuật toán | Metric / Tiêu chí | Đóng gói |
| --- | --- | --- | --- |
| **RIP** | Distance Vector (Bellman-Ford) | Hop count (tối đa 15, 16 = $\infty$) | UDP cổng 520 |
| **OSPF** | Link State (Dijkstra SPF) | Cost ($\propto 1 / \text{Bandwidth}$) | IP Protocol 89 |
| **BGP** | Path Vector | Chính sách AS & `AS-PATH` | TCP cổng 179 |

**Bellman-Ford:** $D_{xy}=\min_{v\in N(x)}\{c_{xv}+D_{vy}\}$  |  **Dijkstra:** $D(v)\leftarrow\min(D(v),D(u)+c(u,v))$  |  **RIP:** cập nhật $30\,\text{s}$, hết hạn tuyến $180\,\text{s}$, metric $16=\infty$.

- `[ĐẠI DIỆN]` (id:`2f975c99` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p3`])
  **Câu hỏi:** Giao thức định tuyến **OSPF** (Open Shortest Path First) thuộc loại nào và sử dụng thuật toán gì để tính cây đường đi ngắn nhất từ bản đồ trạng thái liên kết (LSDB)?
  - A. Link-state; mỗi router chạy Dijkstra (SPF) trên LSDB để tính đường ngắn nhất. ✅
  - B. Distance vector; mỗi router chạy Bellman–Ford trên bảng neighbor để tính đường.
  - C. Path vector; mỗi router chạy DUAL trên AS-path để tính đường ngắn nhất.
  - D. Link-state; mỗi router chạy Bellman–Ford trên LSDB để tính đường ngắn nhất.
  - *Giải thích:* Đáp án đúng: Đúng: OSPF là giao thức link-state, đồng bộ LSDB rồi chạy Dijkstra. 💡 Nguyên lý gốc (Định tuyến & chuyển tiếp): So sánh thuật toán: Distance Vector ( RIP — Bellman-Ford, metric = số hop tối đa 15, trao đổi bảng định tuyến với láng giềng, hội tụ chậm, dễ gặp count-to-infinity) vs Link State ( OSPF — Dijkstra SPF, metric = cost theo băng thông, phát ngập LSA xây bản đồ toàn vùng, hội tụ nhanh).
- `[ĐẠI DIỆN]` (id:`72a2d7c0` · diff:`medium` · type:`calculation` · tier:`tier2` · neo:[`f1`, `p3`])
  **Câu hỏi:** OSPF dùng băng thông tham chiếu 100 Mbps. Đường đi gồm hai liên kết nối tiếp 10 Mbps và 100 Mbps. Tổng cost của đường đi là bao nhiêu?
  - A. Cost bằng 2, gồm cost 1 của liên kết 10 Mbps cộng cost 1 của liên kết 100 Mbps
  - B. Cost bằng 110, gồm cost 100 của liên kết 10 Mbps cộng cost 10 của liên kết 100 Mbps
  - C. Cost bằng 11, gồm cost 10 của liên kết 10 Mbps cộng cost 1 của liên kết 100 Mbps ✅
  - D. Cost bằng 10, vì OSPF chỉ tính cost của liên kết chậm nhất trên toàn bộ đường đi
  - *Giải thích:* Đáp án đúng: Đúng: Cost mỗi liên kết bằng băng thông tham chiếu chia băng thông liên kết: 100/10 = 10 và 100/100 = 1, tổng đường đi là 11. OSPF cộng cost mọi liên kết ra trên đường đi, không chỉ lấy liên kết chậm nhất.
- `[ĐẠI DIỆN]` (id:`985b3b7b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Giao thức định tuyến **RIP** (Routing Information Protocol) hoạt động dựa trên thuật toán nào, dùng thông số gì làm độ đo (Metric) và giới hạn tối đa bao nhiêu bước nhảy (hop)?
  - A. Link-state (Dijkstra), metric là chi phí liên kết, tối đa $15$ hop.
  - B. Distance vector (Bellman–Ford), metric là số hop, tối đa $15$ hop. ✅
  - C. Distance vector (Bellman–Ford), metric là băng thông, tối đa $255$ hop.
  - D. Path vector, metric là AS-path và chính sách, tối đa $15$ hop.
  - *Giải thích:* Đáp án đúng: RIP là giao thức distance vector dựa trên Bellman–Ford, trao đổi vector khoảng cách với láng giềng. Metric là số hop, tối đa $15$, còn $16$ được coi là không tới được.
  - `[MỞ RỘNG của 985b3b7b]` (id:`2ffc27f0` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Một router chạy RIP nhận quảng bá từ router lân cận rằng mạng đích X cách router lân cận đó 15 hop. Router này sẽ xử lý tuyến tới X như thế nào?
    - A. Cài đặt tuyến với metric 16 và ưu tiên hơn các tuyến có metric 15 khác.
    - B. Cài đặt tuyến với metric 15 vì không cộng thêm hop tới router lân cận.
    - C. Coi mạng đích là không tới được vì metric tính được bằng 16 hop. ✅
    - D. Chuyển sang dùng chi phí liên kết để tính lại tuyến đường tối ưu hơn.
    - *Giải thích:* Đáp án đúng: Đúng: 15 + 1 = 16, là giá trị vô cực trong RIP nên đích không tới được.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t06__p1` (4 đại diện + 7 mở rộng)

Khi nhiều mục trong bảng định tuyến cùng khớp với địa chỉ IP đích, Router luôn chọn mục có **tiền tố dài nhất (LPM — Longest Prefix Match)**. Phân biệt Định tuyến tĩnh (cấu hình thủ công, ổn định cho mạng nhỏ) với Định tuyến động (tự động thích ứng khi thay đổi topo).

- `[ĐẠI DIỆN]` (id:`64669ec0` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
  **Câu hỏi:** Bảng định tuyến của một router gồm 4 tuyến: (1) 10.20.0.0/16 → Cổng A; (2) 10.20.16.0/20 → Cổng B; (3) 10.20.24.0/21 → Cổng C; (4) 0.0.0.0/0 → Cổng D. Khi nhận gói tin có IP đích 10.20.25.5, router chuyển tiếp ra cổng nào?
  - A. Cổng C (10.20.24.0/21). ✅
  - B. Cổng B (10.20.16.0/20).
  - C. Cổng A (10.20.0.0/16).
  - D. Cổng D (0.0.0.0/0).
  - *Giải thích:* Đáp án đúng: Đúng: $10.20.25.5$ khớp cả bốn tuyến, trong đó $10.20.24.0/21$ bao phủ octet thứ ba từ $24$ đến $31$ và là tiền tố khớp dài nhất nên thắng theo LPM.
  - `[MỞ RỘNG của 64669ec0]` (id:`6802a439` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p1`, `t2`])
    **Câu hỏi:** Router tại một chi nhánh có bảng định tuyến gồm: (1) 172.20.0.0/16 → Cổng 1; (2) 172.20.32.0/19 → Cổng 2; (3) 172.20.48.0/20 → Cổng 3; (4) 0.0.0.0/0 → Cổng 4. Một gói tin gửi tới máy chủ có địa chỉ đích 172.20.55.9 sẽ được chuyển tiếp ra cổng nào?
    - A. Cổng 1, theo tuyến 172.20.0.0/16.
    - B. Cổng 4, theo tuyến 0.0.0.0/0.
    - C. Cổng 3, theo tuyến 172.20.48.0/20. ✅
    - D. Cổng 2, theo tuyến 172.20.32.0/19.
    - *Giải thích:* Đáp án đúng: Đúng, vì 172.20.55.9 thuộc dải 172.20.48.0/20 và đây là tiền tố khớp dài nhất.
- `[ĐẠI DIỆN]` (id:`6a380b08` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
  **Câu hỏi:** Trong quá trình tra cứu bảng định tuyến không phân lớp (CIDR) khi một địa chỉ IP đích đồng thời khớp với nhiều mục có độ dài tiền tố khác nhau (ví dụ khớp cả `180.70.65.0/24` lẫn `180.70.65.128/25`), Router sẽ chọn mục nào?
  - A. Chọn mục tiền tố ngắn nhất khớp đích, ở đây là `180.70.65.0/24`.
  - B. Chọn mục tiền tố dài nhất khớp đích, ở đây là `180.70.65.128/25`. ✅
  - C. Chọn mục được khai báo trước trong bảng, bất kể độ dài tiền tố khớp đích.
  - D. Chọn tuyến mặc định `0.0.0.0/0` trước mọi mục tiền tố cụ thể hơn.
  - *Giải thích:* Đáp án đúng: Đúng vì /25 khớp nhiều bit địa chỉ đích hơn /24, tức mô tả dải đích cụ thể hơn, nên được ưu tiên theo LPM.
  - `[MỞ RỘNG của 6a380b08]` (id:`bfe1af9d` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Bảng định tuyến gồm: 10.0.0.0/8, 10.20.0.0/16, 10.20.30.0/25 và 10.20.30.64/26. Khi nhận gói tin đích 10.20.30.70, router chọn mục nào để chuyển tiếp?
    - A. Chọn mục 10.20.30.0/25 vì tiền tố này khớp và ngắn hơn mục /26.
    - B. Chọn mục 10.20.30.64/26 vì tiền tố này khớp và dài nhất trong bảng. ✅
    - C. Chọn mục 10.20.0.0/16 vì tiền tố này bao phủ toàn bộ mạng đích cần đến.
    - D. Chọn mục 10.0.0.0/8 vì tiền tố này xuất hiện trước các mục còn lại.
    - *Giải thích:* Đáp án đúng: Đúng vì /26 là tiền tố khớp dài nhất.
  - `[MỞ RỘNG của 6a380b08]` (id:`f9876f92` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Router có các mục định tuyến: 192.168.10.0/24, 192.168.10.128/25, 192.168.10.192/26 và 0.0.0.0/0. Gói tin có địa chỉ IP đích 192.168.10.200 sẽ được chuyển tiếp theo mục nào?
    - A. Theo mục 192.168.10.0/24 vì đây là tiền tố khớp ngắn nhất trong bảng.
    - B. Theo mục 192.168.10.128/25 vì đây là tiền tố khớp ở mức trung bình.
    - C. Theo mục 192.168.10.192/26 vì đây là tiền tố khớp dài nhất trong bảng. ✅
    - D. Theo mục 0.0.0.0/0 vì tuyến mặc định luôn được ưu tiên hơn các tuyến khác.
    - *Giải thích:* Đáp án đúng: Đúng vì /26 là tiền tố khớp dài nhất.
- `[ĐẠI DIỆN]` (id:`f0281de9` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
  **Câu hỏi:** Một Router có bảng định tuyến chứa 4 tuyến: `67.125.64.0/19`, `67.125.0.0/17`, `67.125.96.0/19` và `67.125.128.0/17`. Gói tin có địa chỉ IP đích **`67.125.90.13`** sẽ được Router chọn chuyển tiếp theo mục nào?
  - A. `67.125.64.0/19` ✅
  - B. `67.125.128.0/17`
  - C. `67.125.96.0/19`
  - D. `67.125.0.0/17`
  - *Giải thích:* Đáp án đúng: Đúng: Octet thứ ba 90 thuộc dải 64–95 của 67.125.64.0/19 và cũng thuộc 67.125.0.0/17; theo LPM, tiền tố dài hơn /19 được chọn.
  - `[MỞ RỘNG của f0281de9]` (id:`27bf2652` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Một Router có bảng định tuyến chứa 4 tuyến: 145.60.96.0/19, 145.60.64.0/18, 145.60.128.0/19 và 145.60.192.0/18. Gói tin có địa chỉ IP đích 145.60.110.25 sẽ được Router chọn chuyển tiếp theo mục nào?
    - A. 145.60.64.0/18
    - B. 145.60.128.0/19
    - C. 145.60.96.0/19 ✅
    - D. 145.60.192.0/18
    - *Giải thích:* Đáp án đúng: Phạm vi octet thứ ba 96–127 chứa 110 và đây là tiền tố khớp dài nhất.
  - `[MỞ RỘNG của f0281de9]` (id:`95f2eab0` · diff:`hard` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Một Router có bảng định tuyến chứa 4 tuyến: 198.75.48.0/20, 198.75.0.0/18, 198.75.64.0/20 và 198.75.128.0/18. Gói tin có địa chỉ IP đích 198.75.57.9 sẽ được Router chọn chuyển tiếp theo mục nào?
    - A. 198.75.64.0/20
    - B. 198.75.0.0/18
    - C. 198.75.128.0/18
    - D. 198.75.48.0/20 ✅
    - *Giải thích:* Đáp án đúng: Phạm vi octet thứ ba 48–63 chứa 57 và đây là tiền tố khớp dài nhất.
- `[ĐẠI DIỆN]` (id:`fed15841` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
  **Câu hỏi:** Cho bảng định tuyến của Router R1 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) `180.70.65.192/26` → `m2`, (2) `180.70.65.128/25` → `m0`, (3) `201.4.22.0/24` → `m3`, (4) `0.0.0.0/0` → `m2` (Default). Nếu có hai gói tin với đích lần lượt là `180.70.65.140` và `18.24.32.78` tới R1, chúng được đẩy ra các cổng giao diện nào?
  - A. Gói 1 ra `m2` theo `/26`; gói 2 ra `m0` theo tuyến mặc định.
  - B. Gói 1 ra `m3` theo `/24`; gói 2 bị hủy vì không khớp tuyến nào.
  - C. Gói 1 ra `m0` theo `/25`; gói 2 ra `m2` theo tuyến mặc định. ✅
  - D. Gói 1 ra `m0` theo `/25`; gói 2 bị hủy vì không khớp tuyến nào.
  - *Giải thích:* Đáp án đúng: Đúng: 180.70.65.140 thuộc dải .128–.255 của 180.70.65.128/25 nên ra m0; 18.24.32.78 không khớp tuyến cụ thể nào nên theo tuyến mặc định 0.0.0.0/0 ra m2.
  - `[MỞ RỘNG của fed15841]` (id:`02855819` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Cho bảng định tuyến của Router R2 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) 192.168.10.192/26 → e1, (2) 192.168.10.128/25 → e0, (3) 10.20.30.0/24 → e3, (4) 0.0.0.0/0 → e2 (Default). Nếu có hai gói tin với đích lần lượt là 192.168.10.150 và 172.16.5.9 tới R2, chúng được đẩy ra các cổng giao diện nào?
    - A. Gói 1 ra e1 theo /26; gói 2 ra e3 theo /24.
    - B. Gói 1 ra e0 theo /25; gói 2 bị hủy vì không khớp.
    - C. Gói 1 ra e0 theo /25; gói 2 ra e2 theo mặc định. ✅
    - D. Gói 1 ra e1 theo /26; gói 2 ra e2 theo mặc định.
    - *Giải thích:* Đáp án đúng: Đúng: gói 1 khớp dài nhất /25, gói 2 chỉ khớp tuyến mặc định /0.
  - `[MỞ RỘNG của fed15841]` (id:`cd8077a1` · diff:`medium` · type:`calculation` · tier:`tier3` · neo:[`p1`, `t2`])
    **Câu hỏi:** Cho bảng định tuyến của Router R3 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) 172.31.48.64/26 → s1, (2) 172.31.48.0/25 → s2, (3) 203.0.113.0/24 → s3, (4) 0.0.0.0/0 → s0 (Default). Nếu có hai gói tin với đích lần lượt là 172.31.48.100 và 198.51.100.20 tới R3, chúng được đẩy ra các cổng giao diện nào?
    - A. Gói 1 ra s2 theo /25; gói 2 ra s0 theo mặc định.
    - B. Gói 1 ra s1 theo /26; gói 2 ra s0 theo mặc định. ✅
    - C. Gói 1 ra s1 theo /26; gói 2 ra s3 theo /24.
    - D. Gói 1 ra s2 theo /25; gói 2 bị hủy vì không khớp.
    - *Giải thích:* Đáp án đúng: Đúng: gói 1 chọn /26 theo khớp tiền tố dài nhất, gói 2 dùng mặc định /0.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t06__t1` (1 đại diện + 1 mở rộng)

Khi Router OSPF nhận LSA có Sequence Number **bằng** bản đang lưu trong LSDB → Router bỏ qua (không flood lại) vì đã có bản mới nhất đó rồi.

- `[ĐẠI DIỆN]` (id:`82a60ac2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`t1`])
  **Câu hỏi:** Khi một Router chạy giao thức **OSPF** nhận được gói tin quảng bá trạng thái liên kết **LSA** có số thứ tự (`Sequence Number`) bằng chính xác số thứ tự của LSA đã lưu trong cơ sở dữ liệu của nó, Router sẽ làm gì?
  - A. Flood tiếp LSA đó ra mọi cổng vì số thứ tự bằng nhau nghĩa là bản mới hơn.
  - B. Thay LSDB bằng LSA đó và tính lại SPF vì số thứ tự bằng nhau nghĩa là bản mới hơn.
  - C. Bỏ qua LSA trùng đó, không flood tiếp vì bản đã lưu có cùng số thứ tự. ✅
  - D. Gửi ICMP Time Exceeded về nguồn vì số thứ tự bằng nhau nghĩa là vòng lặp định tuyến.
  - *Giải thích:* Đáp án đúng: Đúng vì Sequence Number bằng nhau nghĩa là router đã lưu đúng phiên bản LSA đó; nó bỏ qua bản trùng và không flood tiếp.
  - `[MỞ RỘNG của 82a60ac2]` (id:`24378820` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`t1`])
    **Câu hỏi:** Liên kết của R2 vừa bị đứt nên R2 phát LSA mới với số thứ tự lớn hơn bản mà R1 đang lưu trong LSDB. Khi nhận LSA này, R1 sẽ xử lý như thế nào?
    - A. Bỏ qua LSA này, giữ nguyên LSDB hiện tại và không flood tiếp tới các router lân cận.
    - B. Chỉ gửi xác nhận cho R2, không cập nhật LSDB và không tính lại cây đường đi ngắn nhất.
    - C. Cập nhật LSA vào LSDB, flood tiếp tới các router lân cận và tính lại cây SPF. ✅
    - D. Xóa toàn bộ LSDB hiện tại, yêu cầu R2 đồng bộ lại và tạm ngừng chuyển tiếp gói tin.
    - *Giải thích:* Đáp án đúng: Đúng, vì số thứ tự lớn hơn nghĩa là LSA mới hơn và cần được lan truyền.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t06__p2` (2 đại diện + 4 mở rộng)

Distance Vector (**RIP**) dùng thuật toán **Bellman-Ford**: mỗi Router định kỳ trao đổi toàn bộ vector khoảng cách với các láng giềng trực tiếp, metric = số bước nhảy (hop count, tối đa 15 hop, 16 là không thể tới đích), hội tụ chậm và có thể gặp vấn đề đếm đến vô cùng (count-to-infinity).

- `[ĐẠI DIỆN]` (id:`063e1a8b` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
  **Câu hỏi:** Phát biểu nào sau đây **ĐÚNG** khi so sánh hai giao thức định tuyến nội miền **RIP** và **OSPF**?
  - A. RIP: distance vector, metric số hop; OSPF: link-state, flood LSA và chạy Dijkstra. ✅
  - B. RIP: link-state, flood LSA và chạy Dijkstra; OSPF: distance vector, metric số hop.
  - C. RIP: distance vector, metric chi phí; OSPF: link-state, metric số hop tối đa 15.
  - D. RIP và OSPF đều là EGP chạy giữa các AS; khác nhau chỉ ở chu kỳ gửi cập nhật.
  - *Giải thích:* Đáp án đúng: Đúng. RIP thuộc distance vector, dùng Bellman-Ford với metric hop count, còn OSPF thuộc link-state, flood LSA để xây LSDB rồi chạy Dijkstra.
  - `[MỞ RỘNG của 063e1a8b]` (id:`5e97c9db` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một mạng nội bộ có đích cách nguồn 18 hop qua các liên kết 1 Gbps, nhưng chỉ cách 4 hop qua các liên kết 10 Mbps. Nhận định nào đúng khi chọn giao thức định tuyến động cho mạng này?
    - A. RIP phù hợp hơn vì tính cost theo băng thông và không giới hạn số hop tới đích.
    - B. OSPF phù hợp hơn vì chỉ đếm số hop, tối đa 15 hop, nên đơn giản trong mạng lớn.
    - C. OSPF phù hợp hơn vì dùng cost liên kết và không bị giới hạn 15 hop như RIP. ✅
    - D. Cả hai đều không dùng được vì là giao thức tĩnh, phải nhập tuyến đường bằng tay.
    - *Giải thích:* Đáp án đúng: Đúng: OSPF dùng cost liên kết, xét được băng thông và vượt qua giới hạn 15 hop.
  - `[MỞ RỘNG của 063e1a8b]` (id:`60e7fb01` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Điểm khác biệt cốt lõi giữa giao thức định tuyến động RIP (thuật toán Bellman-Ford) và OSPF (thuật toán Dijkstra) là gì?
    - A. RIP trao đổi vector khoảng cách (max 15 hop); OSPF xây bản đồ liên kết toàn vùng theo cost. ✅
    - B. RIP xây bản đồ toàn vùng theo băng thông; OSPF chỉ trao đổi số hop tối đa 15.
    - C. RIP chạy trên TCP cổng 179; OSPF chạy trên UDP cổng 520.
    - D. Cả RIP và OSPF đều là giao thức định tuyến tĩnh do người dùng nhập tay.
    - *Giải thích:* Đáp án đúng: Đúng: RIP thuộc họ Distance Vector, chỉ biết khoảng cách qua láng giềng với metric hop count tối đa $15$; OSPF thuộc họ Link State, phát ngập LSA để mọi router có bản đồ topo và chạy Dijkstra theo cost.
  - `[MỞ RỘNG của 063e1a8b]` (id:`85fdb359` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `p3`])
    **Câu hỏi:** Một AS có đường kính lớn hơn 15 hop và các liên kết có băng thông rất khác nhau. Nhận định nào đúng khi lựa chọn giao thức định tuyến nội miền cho AS này?
    - A. RIP phù hợp hơn vì flood LSA, duy trì LSDB và dùng Dijkstra với metric chi phí liên kết.
    - B. OSPF phù hợp hơn vì đếm số hop, giới hạn tối đa 15 hop và chỉ trao đổi vector khoảng cách.
    - C. OSPF phù hợp hơn vì flood LSA, duy trì LSDB và dùng Dijkstra với metric chi phí liên kết. ✅
    - D. RIP phù hợp hơn vì đếm số hop, không giới hạn đường kính và phân biệt tốt băng thông liên kết.
    - *Giải thích:* Đáp án đúng: Đúng vì OSPF dùng link-state, LSA, LSDB và Dijkstra với chi phí liên kết.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:985b3b7b` — Giao thức định tuyến **RIP** (Routing Information Protocol) hoạt động dựa trên thuật toán nào, dùng thông số gì làm độ…
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 985b3b7b]` `id:2ffc27f0` — Một router chạy RIP nhận quảng bá từ router lân cận rằng mạng đích X cách router lân cận đó 15 hop. Router này sẽ xử lý…

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t06__t2` (4 đại diện + 7 mở rộng)

Quên nguyên tắc LPM: nếu IP đích khớp cả `/17` và `/19` thì luôn chọn `/19`.

- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:64669ec0` — Bảng định tuyến của một router gồm 4 tuyến: (1) 10.20.0.0/16 → Cổng A; (2) 10.20.16.0/20 → Cổng B; (3) 10.20.24.0/21 →…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 64669ec0]` `id:6802a439` — Router tại một chi nhánh có bảng định tuyến gồm: (1) 172.20.0.0/16 → Cổng 1; (2) 172.20.32.0/19 → Cổng 2; (3) 172.20.48…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:6a380b08` — Trong quá trình tra cứu bảng định tuyến không phân lớp (CIDR) khi một địa chỉ IP đích đồng thời khớp với nhiều mục có đ…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 6a380b08]` `id:bfe1af9d` — Bảng định tuyến gồm: 10.0.0.0/8, 10.20.0.0/16, 10.20.30.0/25 và 10.20.30.64/26. Khi nhận gói tin đích 10.20.30.70, rout…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của 6a380b08]` `id:f9876f92` — Router có các mục định tuyến: 192.168.10.0/24, 192.168.10.128/25, 192.168.10.192/26 và 0.0.0.0/0. Gói tin có địa chỉ IP…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:f0281de9` — Một Router có bảng định tuyến chứa 4 tuyến: `67.125.64.0/19`, `67.125.0.0/17`, `67.125.96.0/19` và `67.125.128.0/17`. G…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của f0281de9]` `id:27bf2652` — Một Router có bảng định tuyến chứa 4 tuyến: 145.60.96.0/19, 145.60.64.0/18, 145.60.128.0/19 và 145.60.192.0/18. Gói tin…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của f0281de9]` `id:95f2eab0` — Một Router có bảng định tuyến chứa 4 tuyến: 198.75.48.0/20, 198.75.0.0/18, 198.75.64.0/20 và 198.75.128.0/18. Gói tin c…
- ↪ *(Xem đầy đủ tại `p1`)* `[ĐẠI DIỆN]` `id:fed15841` — Cho bảng định tuyến của Router R1 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) `180.70.65.192/26` → `m2`, (2) `180…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của fed15841]` `id:02855819` — Cho bảng định tuyến của Router R2 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) 192.168.10.192/26 → e1, (2) 192.168…
  - ↪ *(Xem đầy đủ tại `p1`)* `[MỞ RỘNG của fed15841]` `id:cd8077a1` — Cho bảng định tuyến của Router R3 gồm 4 dòng theo thứ tự dài đến ngắn của Mask: (1) 172.31.48.64/26 → s1, (2) 172.31.48…

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t06__p3` (4 đại diện + 5 mở rộng)

Link State (**OSPF**) dùng thuật toán **Dijkstra (SPF)**: mỗi Router phát ngập thông tin trạng thái liên kết (LSA) để xây bản đồ toàn vùng, metric = chi phí (cost tỷ lệ nghịch băng thông), hội tụ nhanh và không bị lặp vô hạn kiểu RIP.

- ↪ *(Xem đầy đủ tại `p2`)* `[ĐẠI DIỆN]` `id:063e1a8b` — Phát biểu nào sau đây **ĐÚNG** khi so sánh hai giao thức định tuyến nội miền **RIP** và **OSPF**?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 063e1a8b]` `id:5e97c9db` — Một mạng nội bộ có đích cách nguồn 18 hop qua các liên kết 1 Gbps, nhưng chỉ cách 4 hop qua các liên kết 10 Mbps. Nhận…
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 063e1a8b]` `id:60e7fb01` — Điểm khác biệt cốt lõi giữa giao thức định tuyến động RIP (thuật toán Bellman-Ford) và OSPF (thuật toán Dijkstra) là gì?
  - ↪ *(Xem đầy đủ tại `p2`)* `[MỞ RỘNG của 063e1a8b]` `id:85fdb359` — Một AS có đường kính lớn hơn 15 hop và các liên kết có băng thông rất khác nhau. Nhận định nào đúng khi lựa chọn giao t…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:2f975c99` — Giao thức định tuyến **OSPF** (Open Shortest Path First) thuộc loại nào và sử dụng thuật toán gì để tính cây đường đi n…
  - `[MỞ RỘNG của 2f975c99]` (id:`04e3c6cd` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Trong một hệ tự trị, khi chi phí một liên kết thay đổi, router kề quảng bá thông tin trạng thái liên kết tới mọi router; mỗi router đồng bộ cơ sở dữ liệu topology rồi tự tính đường tối ưu từ chính nó. Cơ chế này thuộc nhóm nào và dùng thuật toán nào?
    - A. Distance-vector; Bellman-Ford dựa trên vector khoảng cách từ láng giềng.
    - B. Link-state; Dijkstra dựa trên bản đồ topology đầy đủ trong LSDB. ✅
    - C. Path-vector; lựa chọn đường dựa trên chuỗi AS và thuộc tính chính sách.
    - D. Định tuyến tĩnh; đường đi do quản trị viên cấu hình thủ công cố định.
    - *Giải thích:* Đáp án đúng: Đúng: flooding LSA tạo LSDB chung, Dijkstra tính đường ngắn nhất từ router nguồn.
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:72a2d7c0` — OSPF dùng băng thông tham chiếu 100 Mbps. Đường đi gồm hai liên kết nối tiếp 10 Mbps và 100 Mbps. Tổng cost của đường đ…
- `[ĐẠI DIỆN]` (id:`c32f653c` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p12`, `p3`])
  **Câu hỏi:** Ưu điểm nổi bật của OSPF so với RIP trong mạng doanh nghiệp lớn là gì?
  - A. Hội tụ chậm, giới hạn 15 hop, metric theo số hop, hỗ trợ area và VLSM/CIDR.
  - B. Hội tụ nhanh, không giới hạn 15 hop, metric theo số hop, không hỗ trợ chia area.
  - C. Hội tụ nhanh, không giới hạn 15 hop, metric theo chi phí, hỗ trợ area và VLSM/CIDR. ✅
  - D. Hội tụ nhanh, giới hạn 15 hop, metric theo chi phí, không hỗ trợ VLSM/CIDR.
  - *Giải thích:* Đáp án đúng: OSPF dùng thuật toán Dijkstra với metric chi phí, thường tỷ lệ nghịch với băng thông, nên chọn đường tốt hơn đếm hop đơn thuần. Nó hội tụ nhanh, không giới hạn $15$ hop và hỗ trợ area cùng VLSM/CIDR.
  - `[MỞ RỘNG của c32f653c]` (id:`67990ae4` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p12`, `p3`])
    **Câu hỏi:** Một doanh nghiệp có đường kính mạng 24 hop, các liên kết có băng thông từ 10 Mbps đến 10 Gbps, cần dùng VLSM/CIDR và chia mạng thành nhiều vùng để giảm phạm vi cập nhật định tuyến. Lựa chọn nào phù hợp nhất?
    - A. Dùng RIPv2 vì metric tính theo chi phí băng thông, hỗ trợ chia area và không giới hạn đường kính mạng.
    - B. Dùng OSPF vì metric tính theo số hop, giới hạn tối đa 15 hop và hỗ trợ chia area cùng VLSM/CIDR.
    - C. Dùng OSPF vì metric tính theo chi phí, không giới hạn 15 hop và hỗ trợ chia area cùng VLSM/CIDR. ✅
    - D. Dùng RIPv1 vì metric tính theo chi phí băng thông, hỗ trợ VLSM/CIDR và không giới hạn đường kính mạng.
    - *Giải thích:* Đáp án đúng: Đúng vì OSPF đáp ứng đồng thời yêu cầu về chi phí, quy mô trên 15 hop, area và VLSM/CIDR.

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t06__t3` (1 đại diện + 1 mở rộng)

Nhầm OSPF Hello với LSA: Hello duy trì neighbor trên liên kết trực tiếp, còn LSA đồng bộ LSDB để tính SPF.

- `[ĐẠI DIỆN]` (id:`0f66ad99` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t3`])
  **Câu hỏi:** Trong giao thức OSPF, vai trò của các bản tin **Hello** và **LSA (Link-State Advertisement)** khác nhau như thế nào?
  - A. LSA phát hiện/duy trì neighbor trực tiếp; Hello mô tả liên kết để đồng bộ LSDB toàn vùng.
  - B. Hello phát hiện/duy trì neighbor trực tiếp; LSA mô tả liên kết để đồng bộ LSDB toàn vùng. ✅
  - C. Hello phát hiện neighbor và đồng bộ LSDB; LSA chỉ duy trì neighbor trực tiếp.
  - D. Hello mô tả liên kết toàn vùng; LSA phát hiện neighbor và tính cây đường ngắn nhất.
  - *Giải thích:* Đáp án đúng: Đúng. Hello được gửi định kỳ tới neighbor trực tiếp để phát hiện và giữ quan hệ kề, còn LSA mô tả trạng thái liên kết và được flood để đồng bộ LSDB toàn vùng.
  - `[MỞ RỘNG của 0f66ad99]` (id:`0d00b914` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p6`, `t3`])
    **Câu hỏi:** Một router OSPF vừa khởi động lại cần trước hết xác nhận các router kề trên cùng liên kết còn hoạt động, sau đó lan truyền thông tin về các liên kết của mình để mọi router trong area cập nhật LSDB. Cặp bản tin nào thực hiện đúng hai nhiệm vụ trên theo thứ tự?
    - A. LSA xác nhận router kề còn hoạt động; Hello lan truyền trạng thái liên kết trong area.
    - B. Hello lan truyền trạng thái liên kết trong area; LSA xác nhận router kề còn hoạt động.
    - C. Hello xác nhận router kề còn hoạt động; LSA lan truyền trạng thái liên kết trong area. ✅
    - D. LSA đồng thời xác nhận router kề; Hello đồng thời cập nhật LSDB cho toàn area.
    - *Giải thích:* Đáp án đúng: Đúng vì Hello duy trì neighbor trực tiếp, còn LSA đồng bộ thông tin liên kết trong LSDB.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t06__p4` (0 đại diện + 0 mở rộng)

Thông số gói tin khi đi qua các Router: địa chỉ IP nguồn/đích giữ nguyên đầu–cuối (không NAT), `TTL` giảm 1 sau mỗi chặng (tính lại Header Checksum IPv4), còn địa chỉ MAC nguồn/đích được đóng lại mới trên từng liên kết chặng kề.

> ⚠️ **GAP (0 câu hỏi):** Block lý thuyết này hiện chưa có câu hỏi kiểm tra nào gắn trực tiếp.

### `[t4]` Bẫy thi thường gặp — `mmt_ch3_t06__t4` (1 đại diện + 1 mở rộng)

Nhầm timer RIP: 30 giây là chu kỳ cập nhật, 180 giây là thời gian hết hạn tuyến.

- `[ĐẠI DIỆN]` (id:`4c20d7cf` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t4`])
  **Câu hỏi:** Trên tầng Giao vận, giao thức định tuyến **RIP** chạy qua giao thức nào và định kỳ gửi bản cập nhật bảng định tuyến sau mỗi bao lâu?
  - A. TCP cổng 179; cập nhật định kỳ mỗi $30$ giây và khi tuyến thay đổi.
  - B. UDP cổng 520; cập nhật định kỳ mỗi $180$ giây và khi tuyến thay đổi.
  - C. IP protocol 89; gửi Hello mỗi $10$ giây và cập nhật khi tuyến thay đổi.
  - D. UDP cổng 520; cập nhật định kỳ mỗi $30$ giây và khi tuyến thay đổi. ✅
  - *Giải thích:* Đáp án đúng: Đúng: RIP đóng gói trong UDP cổng $520$, gửi toàn bộ vector khoảng cách mỗi $30$ giây và gửi cập nhật kích hoạt khi có tuyến thay đổi.
  - `[MỞ RỘNG của 4c20d7cf]` (id:`3b8902d2` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p8`, `t4`])
    **Câu hỏi:** Trong RIPv2, bộ định tuyến gửi thông điệp cập nhật định tuyến tới địa chỉ nào và giới hạn số hop được quy định ra sao?
    - A. Gửi tới địa chỉ multicast 224.0.0.5; tuyến hợp lệ tối đa 15 hop, 16 hop được coi là vô cực.
    - B. Gửi tới địa chỉ multicast 224.0.0.9; tuyến hợp lệ tối đa 30 hop, 31 hop được coi là vô cực.
    - C. Gửi tới địa chỉ multicast 224.0.0.9; tuyến hợp lệ tối đa 15 hop, 16 hop được coi là vô cực. ✅
    - D. Gửi tới địa chỉ broadcast 255.255.255.255; tuyến hợp lệ tối đa 15 hop, 16 hop được coi là vô cực.
    - *Giải thích:* Đáp án đúng: Đúng: RIPv2 dùng 224.0.0.9 và metric 16 biểu thị vô cực.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t06__p5` (1 đại diện + 1 mở rộng)

**Các bước Dijkstra:** Đặt $N'$ là tập đỉnh đã chốt đường ngắn nhất. Khởi tạo $D(s)=0$ cho nút nguồn $s$, $D(v)=c(s,v)$ nếu $v$ kề trực tiếp với $s$, ngược lại $D(v)=\infty$. Lặp lại việc chọn đỉnh $u\notin N'$ có $D(u)$ nhỏ nhất, đưa $u$ vào $N'$, rồi **nới lỏng** các đỉnh kề $v$ bằng $D(v)=\min(D(v),D(u)+c(u,v))$ và cập nhật nút tiền nhiệm khi tìm được đường rẻ hơn; thuật toán yêu cầu chi phí liên kết không âm.

- `[ĐẠI DIỆN]` (id:`03ad051f` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`])
  **Câu hỏi:** Xét mạng gồm 3 router X, Y, Z với trọng số liên kết: X–Y = 4, X–Z = 10, Y–Z = 2. Áp dụng thuật toán Dijkstra từ nguồn X, tại bước thứ hai (sau khi chọn đỉnh gần nhất tiếp theo), khoảng cách ngắn nhất từ X tới Z và nút kế tiếp (next-hop) từ X đi Z là bao nhiêu?
  - A. Khoảng cách = 6; next-hop từ X là Y. ✅
  - B. Khoảng cách = 10; next-hop từ X là Z.
  - C. Khoảng cách = 8; next-hop từ X là Y.
  - D. Khoảng cách = 12; next-hop từ X là Y.
  - *Giải thích:* Đáp án đúng: Đúng. Ban đầu $D(Y)=4$, $D(Z)=10$ nên chọn Y trước, rồi nới lỏng $D(Z)=\min(10,4+2)=6$ qua Y, vậy next-hop từ X là Y.
  - `[MỞ RỘNG của 03ad051f]` (id:`c131e784` · diff:`hard` · type:`calculation` · tier:`tier1` · neo:[`p5`])
    **Câu hỏi:** Xét mạng gồm 3 router S, T, U với trọng số liên kết: S–T = 7, S–U = 18, T–U = 5. Áp dụng thuật toán Dijkstra từ nguồn S, sau bước chọn đỉnh thứ hai không tính đỉnh nguồn, khoảng cách ngắn nhất từ S tới U và nút kế tiếp (next-hop) từ S đi U là bao nhiêu?
    - A. Khoảng cách = 18; next-hop từ S là U.
    - B. Khoảng cách = 12; next-hop từ S là T. ✅
    - C. Khoảng cách = 14; next-hop từ S là T.
    - D. Khoảng cách = 10; next-hop từ S là T.
    - *Giải thích:* Đáp án đúng: Đúng vì đường S–T–U có chi phí 7 + 5 = 12, nhỏ hơn đường trực tiếp.

### `[t5]` Bẫy thi thường gặp — `mmt_ch3_t06__t5` (2 đại diện + 2 mở rộng)

Split Horizon là không quảng bá ngược tuyến; Poison Reverse là quảng bá ngược với metric 16.

- `[ĐẠI DIỆN]` (id:`758aad59` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p9`, `t5`])
  **Câu hỏi:** Trong giao thức định tuyến Distance-Vector (như RIP dùng Bellman-Ford), hiện tượng 'đếm tới vô cực' (Count-to-infinity) xảy ra trong tình huống nào và kỹ thuật nào thường dùng để giảm thiểu?
  - A. Khi một liên kết bị đứt nhưng tin xấu lan truyền chậm tạo vòng lặp quảng bá lẫn nhau; giảm thiểu bằng Split Horizon / Poison Reverse. ✅
  - B. Khi các router đồng bộ toàn bộ đồ thị LSDB quá nhanh; giảm thiểu bằng thuật toán Dijkstra.
  - C. Khi một tuyến có prefix /0 bị xóa khỏi bảng định tuyến; giảm thiểu bằng ARP.
  - D. Khi hai máy tính cùng dùng chung một địa chỉ IP tĩnh; giảm thiểu bằng DHCP.
  - *Giải thích:* Đáp án đúng: Đúng vì khi liên kết đứt, các router láng giềng có thể quảng bá cho nhau tuyến cũ qua vòng lặp, khiến chi phí tăng dần từng bước; Split Horizon ngăn quảng bá ngược tuyến đã học, còn Poison Reverse quảng bá tuyến đó với chi phí vô cực.
  - `[MỞ RỘNG của 758aad59]` (id:`2840156f` · diff:`hard` · type:`theory` · tier:`tier1` · neo:[`p9`, `t5`])
    **Câu hỏi:** Một mạng đích N nằm sau R3 trong chuỗi R1-R2-R3. Liên kết R3-N bị đứt, nhưng R2 vẫn quảng bá cho R3 một đường tới N vốn đi qua chính R3. Điều gì có thể xảy ra và cơ chế nào giúp ngăn quảng bá ngược này?
    - A. R3 lập tức xóa mọi tuyến liên quan và toàn mạng hội tụ ngay; cơ chế ngăn quảng bá ngược là flooding LSA tới mọi router.
    - B. R3 chuyển sang dùng LSDB để chạy Dijkstra và tính lại cây đường ngắn nhất; cơ chế ngăn quảng bá ngược là đồng bộ cơ sở dữ liệu.
    - C. R3 tin đường qua R2, hai router liên tục cập nhật chi phí tăng dần tạo vòng lặp đếm tới vô cực; Split Horizon hoặc Poison Reverse giúp ngăn quảng bá ngược. ✅
    - D. R3 gửi ARP để tìm địa chỉ MAC của mạng N và khôi phục liên kết đã đứt; cơ chế ngăn quảng bá ngược là cấp phát địa chỉ bằng DHCP.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là vòng lặp quảng bá lẫn nhau gây count-to-infinity, được giảm thiểu bằng Split Horizon hoặc Poison Reverse.
- `[ĐẠI DIỆN]` (id:`a6fbb294` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t5`])
  **Câu hỏi:** Cơ chế **Split Horizon** và **Poison Reverse** trong định tuyến Vector khoảng cách (RIP) được thiết kế nhằm giải quyết vấn đề gì?
  - A. Hạn chế vòng lặp và đếm tới vô cực bằng cách không quảng bá ngược tuyến, hoặc gán metric 16. ✅
  - B. Hạn chế vòng lặp và đếm tới vô cực bằng cách quảng bá ngược tuyến với metric giảm 1.
  - C. Tăng tốc hội tụ và giảm bảng định tuyến bằng cách gộp các tuyến thành tiền tố ngắn hơn.
  - D. Chia vùng định tuyến và giảm lưu lượng cập nhật bằng cách chỉ quảng bá tuyến mặc định.
  - *Giải thích:* Đáp án đúng: Split Horizon không quảng bá một tuyến ngược lại láng giềng đã dạy tuyến đó, còn Poison Reverse quảng bá ngược với metric $16$ tức vô cực. Cả hai đều ngăn vòng lặp và giảm hiện tượng đếm tới vô cực.
  - `[MỞ RỘNG của a6fbb294]` (id:`77afdfa1` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p9`, `t5`])
    **Câu hỏi:** R2 học tuyến tới mạng đích X qua R1 với metric 3. Khi gửi cập nhật RIP trở lại R1 theo cơ chế Poison Reverse, R2 sẽ quảng bá tuyến tới X như thế nào?
    - A. Quảng bá X với metric 4 để R1 biết đường vòng qua R2 dài hơn một hop.
    - B. Quảng bá X với metric 16 để R1 coi đường vòng qua R2 là không tới được. ✅
    - C. Quảng bá X với metric 2 để R1 ưu tiên đường vòng qua R2 hơn đường gốc.
    - D. Quảng bá X với metric 3 để R1 xác nhận đường vòng qua R2 vẫn còn ổn định.
    - *Giải thích:* Đáp án đúng: Đúng: metric 16 trong RIP biểu thị không tới được, đúng bản chất Poison Reverse.

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t06__p6` (1 đại diện + 1 mở rộng)

**OSPF Hello và LSA:** Bản tin **Hello** được gửi định kỳ trên liên kết để phát hiện router láng giềng trực tiếp, kiểm tra kết nối hai chiều và duy trì quan hệ neighbor/adjacency. Ngược lại, **LSA** chứa thông tin trạng thái liên kết được flood để các router trong area đồng bộ LSDB và chạy SPF; Hello không dùng để quảng bá toàn bộ bảng định tuyến.

- ↪ *(Xem đầy đủ tại `t3`)* `[ĐẠI DIỆN]` `id:0f66ad99` — Trong giao thức OSPF, vai trò của các bản tin **Hello** và **LSA (Link-State Advertisement)** khác nhau như thế nào?
  - ↪ *(Xem đầy đủ tại `t3`)* `[MỞ RỘNG của 0f66ad99]` `id:0d00b914` — Một router OSPF vừa khởi động lại cần trước hết xác nhận các router kề trên cùng liên kết còn hoạt động, sau đó lan tru…

### `[t6]` Bẫy thi thường gặp — `mmt_ch3_t06__t6` (1 đại diện + 1 mở rộng)

RPF kiểm tra giao diện gói multicast đi vào có nằm trên đường ngược ngắn nhất về nguồn hay không, không kiểm tra giao diện đích như định tuyến unicast thông thường.

- `[ĐẠI DIỆN]` (id:`ba50af6b` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t6`])
  **Câu hỏi:** Trong định tuyến Multicast, cơ chế **RPF (Reverse Path Forwarding)** được sử dụng để làm gì?
  - A. Chỉ chuyển tiếp gói multicast đến từ giao diện trên đường ngược ngắn nhất về nguồn. ✅
  - B. Chỉ chuyển tiếp gói multicast đến từ giao diện trên đường xuôi ngắn nhất tới đích.
  - C. Chuyển tiếp mọi gói multicast ra mọi giao diện, trừ giao diện đã nhận gói đó.
  - D. Chuyển tiếp gói multicast theo địa chỉ MAC đích đã học trong bảng của switch.
  - *Giải thích:* Đáp án đúng: RPF kiểm tra gói có đến từ giao diện nằm trên đường ngắn nhất quay về nguồn hay không. Nếu đúng giao diện này mới chuyển tiếp, nhờ đó tránh vòng lặp và gói trùng.
  - `[MỞ RỘNG của ba50af6b]` (id:`5fd92ded` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p11`, `t6`])
    **Câu hỏi:** Một router nhận cùng một gói multicast từ nguồn S qua hai giao diện: eth1 nằm trên đường ngắn nhất từ router về S, còn eth2 thì không. Theo kiểm tra RPF, router xử lý thế nào?
    - A. Chuyển tiếp cả hai bản sao ra các giao diện còn lại để tăng độ tin cậy phân phối.
    - B. Chỉ chuyển tiếp bản sao đến qua eth2 vì đường này ít được dùng cho lưu lượng unicast.
    - C. Chỉ chuyển tiếp bản sao đến qua eth1 và loại bỏ bản sao đến qua eth2. ✅
    - D. Loại bỏ cả hai bản sao vì gói multicast không được đến qua nhiều giao diện.
    - *Giải thích:* Đáp án đúng: Đúng: eth1 là giao diện RPF hợp lệ, còn bản sao qua eth2 phải bị loại bỏ.

### `[p7]` Nguyên lý cốt lõi — `mmt_ch3_t06__p7` (3 đại diện + 1 mở rộng)

**Hệ tự trị (AS) và định tuyến phân cấp:** AS là một miền mạng thuộc một chính quyền quản trị, dùng IGP như RIP/OSPF bên trong và giao thức liên AS như BGP ở biên. Phân cấp giúp **mở rộng quy mô** nhờ gộp tuyến, giảm kích thước bảng định tuyến và lượng cập nhật, đồng thời bảo đảm **quyền tự chủ chính sách** để mỗi AS tự chọn cách định tuyến nội bộ và chính sách trao đổi tuyến với AS khác.

- `[ĐẠI DIỆN]` (id:`4403ccc7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
  **Câu hỏi:** Vì sao trong kiến trúc Internet hiện đại bắt buộc phải sử dụng **Định tuyến phân cấp (Hierarchical Routing)** theo các Hệ tự trị (AS) thay vì để tất cả Router chạy một giao thức phẳng duy nhất?
  - A. Giảm kích thước bảng/cập nhật định tuyến và buộc mọi AS dùng chung một chính sách.
  - B. Tăng độ chính xác của từng tuyến host và giữ quyền tự chủ chính sách cho từng AS.
  - C. Loại bỏ nhu cầu địa chỉ IP tại máy đầu cuối và giảm cập nhật định tuyến toàn cầu.
  - D. Giảm kích thước bảng/cập nhật định tuyến và giữ quyền tự chủ chính sách cho từng AS. ✅
  - *Giải thích:* Đáp án đúng: Đúng: gộp tuyến theo AS giúp bảng định tuyến và lượng cập nhật không phình theo toàn bộ Internet, đồng thời mỗi AS vẫn tự chọn giao thức nội bộ và chính sách trao đổi tuyến với bên ngoài.
  - `[MỞ RỘNG của 4403ccc7]` (id:`e7b63645` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
    **Câu hỏi:** Một liên mạng gồm nhiều nhà cung cấp và tổ chức độc lập muốn mở rộng quy mô, nhưng không muốn mọi router phải lưu tuyến chi tiết tới từng mạng con bên ngoài. Cách tổ chức định tuyến nào phù hợp nhất?
    - A. Gộp mọi router vào một miền định tuyến phẳng, trao đổi toàn bộ tuyến chi tiết và áp dụng một chính sách chung cho mọi tổ chức.
    - B. Chia liên mạng thành các AS, dùng định tuyến nội bộ cho chi tiết trong AS và định tuyến liên AS cho thông tin tổng hợp cùng chính sách riêng. ✅
    - C. Loại bỏ bảng định tuyến tại các router biên, để máy đầu cuối tự chọn đường đi cho từng gói tin dựa trên địa chỉ đích của nó.
    - D. Giữ một giao thức phẳng trên toàn liên mạng, tăng bộ nhớ cho router và yêu cầu mọi tổ chức dùng chung chính sách lưu lượng.
    - *Giải thích:* Đáp án đúng: Đúng vì cách chia AS vừa bảo đảm khả năng mở rộng, vừa giữ quyền tự chủ chính sách cho từng tổ chức.
- `[ĐẠI DIỆN]` (id:`6bb932b7` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p7`])
  **Câu hỏi:** Trong mô hình định tuyến phân cấp của Internet, cụm từ **AS (Autonomous System — Hệ tự trị)** dùng để chỉ khái niệm gì?
  - A. Tập mạng/router dưới nhiều quyền quản trị độc lập, chung một tuyến mặc định và EGP nội bộ.
  - B. Một router biên duy nhất nối hai ISP, chạy BGP với chính sách do cả hai ISP cùng quyết định.
  - C. Tập mạng/router dưới một quyền quản trị thống nhất, chung chính sách định tuyến và IGP nội bộ. ✅
  - D. Một vùng OSPF duy nhất trong doanh nghiệp, chạy LSA với chính sách do Area 0 quyết định.
  - *Giải thích:* Đáp án đúng: Đúng: AS là miền quản trị định tuyến thống nhất; bên trong chạy IGP, giữa các AS chạy BGP.
- `[ĐẠI DIỆN]` (id:`b873cfb5` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p16`, `p7`])
  **Câu hỏi:** Phân loại nào sau đây ĐÚNG về hai nhóm giao thức định tuyến nội miền (**IGP** - Intradomain) và ngoại miền (**EGP** - Interdomain) trên Internet?
  - A. IGP trong một AS: BGP; EGP giữa các AS: RIP, OSPF.
  - B. IGP trong một AS: RIP, BGP; EGP giữa các AS: OSPF.
  - C. IGP trong một AS: RIP, OSPF; EGP giữa các AS: BGP. ✅
  - D. IGP trong một AS: OSPF, BGP; EGP giữa các AS: RIP.
  - *Giải thích:* Đáp án đúng: Đúng: RIP/OSPF là giao thức nội miền, BGP là giao thức ngoại miền giữa các AS. 💡 Nguyên lý gốc (Định tuyến & chuyển tiếp): Phân loại giao thức định tuyến: Nội miền IGP (chạy trong 1 Hệ tự trị AS: RIP, OSPF, EIGRP) và Ngoại miền EGP (chạy giữa các AS: BGP).

### `[t7]` Bẫy thi thường gặp — `mmt_ch3_t06__t7` (1 đại diện + 1 mở rộng)

Gateway 0.0.0.0 không phải địa chỉ gateway thật mà biểu thị tuyến kết nối trực tiếp, thường không có cờ G.

- `[ĐẠI DIỆN]` (id:`dabe7274` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p13`, `t7`])
  **Câu hỏi:** Trong bảng định tuyến của hệ điều hành Linux/Unix hiển thị qua lệnh `netstat -rn`, cột `Gateway` có giá trị `0.0.0.0` và không có cờ `G` (chỉ có cờ `U`) mang ý nghĩa gì?
  - A. Đích phải qua gateway mặc định trên giao diện đó; cờ G bị ẩn vì tuyến đang hoạt động.
  - B. Tuyến đã hỏng và không còn gateway; cờ U chỉ cho biết giao diện vẫn đang bật.
  - C. Đích là máy chủ DNS mặc định; gateway 0.0.0.0 là địa chỉ dự phòng của DNS.
  - D. Đích kết nối trực tiếp trên giao diện đó; không cần router chặng kế, nên không có cờ G. ✅
  - *Giải thích:* Đáp án đúng: Đúng: Gateway 0.0.0.0 nghĩa là không có router chặng kế vì mạng đích gắn trực tiếp trên giao diện đó, nên chỉ có cờ U mà không có cờ G.
  - `[MỞ RỘNG của dabe7274]` (id:`a74212e2` · diff:`medium` · type:`theory` · tier:`tier3` · neo:[`p13`, `t7`])
    **Câu hỏi:** Trong bảng định tuyến Linux hiển thị bằng lệnh netstat -rn có một dòng: Destination 0.0.0.0, Gateway 10.0.0.1, Genmask 0.0.0.0, Flags UG, Iface eth0. Dòng này mang ý nghĩa gì?
    - A. Mạng 0.0.0.0 kết nối trực tiếp qua eth0 nên gói tin không cần đi qua router chặng kế.
    - B. Địa chỉ 10.0.0.1 là máy chủ DNS mặc định và mọi truy vấn tên miền đều gửi qua eth0.
    - C. Mọi đích không khớp tuyến cụ thể hơn đều được gửi qua router 10.0.0.1 trên giao diện eth0. ✅
    - D. Giao diện eth0 đã mất địa chỉ IP nên hệ thống dùng 0.0.0.0 làm địa chỉ nguồn tạm thời.
    - *Giải thích:* Đáp án đúng: Đúng vì đây là tuyến mặc định qua gateway 10.0.0.1 trên eth0.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch3_t06__p8` (1 đại diện + 1 mở rộng)

**Timer của RIP:** Router RIP gửi cập nhật định kỳ mỗi **30 giây** qua UDP cổng 520 và có thể gửi cập nhật kích hoạt khi tuyến thay đổi. Nếu không nhận được thông tin mới về một tuyến trong **180 giây**, tuyến bị coi là hết hạn/không còn tới được; 180 giây là thời gian hết hạn, không phải chu kỳ cập nhật.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:4c20d7cf` — Trên tầng Giao vận, giao thức định tuyến **RIP** chạy qua giao thức nào và định kỳ gửi bản cập nhật bảng định tuyến sau…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 4c20d7cf]` `id:3b8902d2` — Trong RIPv2, bộ định tuyến gửi thông điệp cập nhật định tuyến tới địa chỉ nào và giới hạn số hop được quy định ra sao?

### `[t8]` Bẫy thi thường gặp — `mmt_ch3_t06__t8` (1 đại diện + 1 mở rộng)

RIPv1 không gửi kèm mặt nạ mạng nên không hỗ trợ VLSM/CIDR; phải dùng RIPv2 (có gửi Subnet Mask và tắt tự động gộp tuyến theo biên lớp).

- `[ĐẠI DIỆN]` (id:`dbf3765f` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p14`, `t8`])
  **Câu hỏi:** Vì sao giao thức định tuyến **RIPv2** hỗ trợ chia mạng con có độ dài mặt nạ thay đổi (**VLSM / CIDR**), trong khi **RIPv1** thì không?
  - A. RIPv2 sử dụng thuật toán Link-State Dijkstra thay vì Distance Vector như RIPv1.
  - B. RIPv2 gửi kèm mặt nạ mạng con (subnet mask) trong bản tin cập nhật và hỗ trợ tắt tự động gộp mạng (classless); RIPv1 không gửi mặt nạ (classful). ✅
  - C. RIPv2 chạy trên TCP cổng 179 và trao đổi thuộc tính AS-PATH giữa các hệ tự trị.
  - D. RIPv2 tăng giới hạn số bước nhảy (hop count) tối đa từ 15 lên 255.
  - *Giải thích:* Đáp án đúng: RIPv2 là giao thức classless: bản tin cập nhật mang kèm subnet mask (và có thể tắt auto-summary), nhờ đó hỗ trợ VLSM và CIDR. RIPv1 là classful không gửi kèm subnet mask. | RIPv2 là giao thức classless: bản tin cập nhật mang kèm subnet mask (và có thể tắt auto-summary), nhờ đó hỗ trợ VLSM và CIDR. RIPv1 là classful không gửi kèm subnet mask.
  - `[MỞ RỘNG của dbf3765f]` (id:`f0c4324a` · diff:`easy` · type:`theory` · tier:`tier3` · neo:[`p14`, `t8`])
    **Câu hỏi:** Hai LAN 10.10.1.0/24 và 10.20.1.0/24 nối qua mạng 192.168.1.0/30, các router đã chạy RIPv2 nhưng chỉ quảng bá mạng 10.0.0.0/8 khiến chọn đường sai. Nguyên nhân và cách sửa đúng là gì?
    - A. RIPv2 không gửi mặt nạ nên phải chuyển sang RIPv1 và bật auto-summary
    - B. RIPv2 bị NAT chặn cập nhật nên phải thêm ip nat inside vào router rip
    - C. Auto-summary đang tóm tắt theo lớp nên phải tắt bằng no auto-summary ✅
    - D. RIPv2 chỉ dùng broadcast nên phải đổi sang gửi multicast 224.0.0.9 ngay
    - *Giải thích:* Đáp án đúng: Đúng vì tắt auto-summary giúp RIPv2 quảng bá đúng các mạng con /24.

### `[p9]` Nguyên lý cốt lõi — `mmt_ch3_t06__p9` (2 đại diện + 2 mở rộng)

**Tin xấu lan chậm, Split Horizon và Poison Reverse:** Trong Distance Vector, tin tốt lan nhanh nhưng khi một liên kết hỏng, các router có thể tiếp tục quảng bá cho nhau những tuyến vòng lặp đã lỗi thời, khiến metric tăng dần tới 16 trong hiện tượng **count-to-infinity**. **Split Horizon** không quảng bá một tuyến trở lại láng giềng mà router đã học tuyến đó; **Poison Reverse** vẫn quảng bá ngược nhưng đặt metric bằng **16** để báo tuyến không dùng được, qua đó giảm vòng lặp hai nút và đếm tới vô cực.

- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:758aad59` — Trong giao thức định tuyến Distance-Vector (như RIP dùng Bellman-Ford), hiện tượng 'đếm tới vô cực' (Count-to-infinity)…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của 758aad59]` `id:2840156f` — Một mạng đích N nằm sau R3 trong chuỗi R1-R2-R3. Liên kết R3-N bị đứt, nhưng R2 vẫn quảng bá cho R3 một đường tới N vốn…
- ↪ *(Xem đầy đủ tại `t5`)* `[ĐẠI DIỆN]` `id:a6fbb294` — Cơ chế **Split Horizon** và **Poison Reverse** trong định tuyến Vector khoảng cách (RIP) được thiết kế nhằm giải quyết…
  - ↪ *(Xem đầy đủ tại `t5`)* `[MỞ RỘNG của a6fbb294]` `id:77afdfa1` — R2 học tuyến tới mạng đích X qua R1 với metric 3. Khi gửi cập nhật RIP trở lại R1 theo cơ chế Poison Reverse, R2 sẽ quả…

### `[p10]` Nguyên lý cốt lõi — `mmt_ch3_t06__p10` (1 đại diện + 1 mở rộng)

**Cây định tuyến multicast:** **Source-Based Tree** xây một cây riêng cho từng cặp (nguồn, nhóm) $(S,G)$, thường cho đường đi tối ưu theo nguồn nhưng cần nhiều trạng thái chuyển tiếp. **Group-Shared Tree** dùng một cây chung cho cả nhóm $(*,G)$ qua điểm hẹn/core **RP (Rendezvous Point)**, giảm trạng thái và đơn giản hóa quản lý nhưng đường đi có thể vòng qua RP nên kém tối ưu hơn.

- `[ĐẠI DIỆN]` (id:`7ba2d669` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`])
  **Câu hỏi:** Trong định tuyến **Multicast**, sự khác biệt cốt lõi giữa phương pháp **Source-Based Tree** (như DVMRP, MOSPF, PIM-DM) và **Group-Shared Tree** (như CBT, PIM-SM) là gì?
  - A. Shared: cây riêng cho mỗi cặp (nguồn, nhóm), tối ưu đường nhưng tốn trạng thái; source-based: một cây chung qua RP/core.
  - B. Source-based: cây riêng cho mỗi cặp (nguồn, nhóm), tối ưu đường nhưng tốn trạng thái; shared: một cây chung qua RP/core. ✅
  - C. Source-based: một cây chung qua RP/core cho mọi nguồn; shared: cây riêng cho mỗi nguồn phát trong nhóm.
  - D. Cả hai đều dùng một cây chung qua RP/core; khác nhau chỉ ở giao thức báo cáo thành viên nhóm.
  - *Giải thích:* Đáp án đúng: Đúng vì Source-Based Tree xây cây riêng cho mỗi cặp (nguồn, nhóm) nên đường đi thường tối ưu nhưng router phải lưu nhiều trạng thái; Group-Shared Tree dùng một cây chung qua RP/core cho cả nhóm nên tiết kiệm trạng thái hơn.
  - `[MỞ RỘNG của 7ba2d669]` (id:`fad43adf` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p10`])
    **Câu hỏi:** Một router nằm trên đường phân phối của nhóm multicast G nhận lưu lượng từ hai nguồn S1 và S2. Nếu dùng cây theo nguồn thay vì cây chia sẻ qua RP/core, trạng thái định tuyến tại router và đánh đổi chính sẽ là gì?
    - A. Duy trì một mục (*, G) chung cho S1 và S2 qua RP, tiết kiệm trạng thái nhưng đường đi có thể không tối ưu.
    - B. Duy trì một mục (*, G) chung cho S1 và S2 qua RP, đường đi luôn tối ưu và trạng thái là ít nhất.
    - C. Duy trì riêng hai mục (S1, G) và (S2, G), đường đi có thể tối ưu hơn nhưng trạng thái tăng theo số nguồn. ✅
    - D. Duy trì riêng hai mục (S1, G) và (S2, G), trạng thái giảm dần theo số nguồn và không cần cây phân phối.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi nguồn có cây và trạng thái riêng, đánh đổi là tốn bộ nhớ định tuyến.

### `[p11]` Nguyên lý cốt lõi — `mmt_ch3_t06__p11` (1 đại diện + 1 mở rộng)

**Nguyên lý RPF trong multicast:** Router chỉ chuyển tiếp gói multicast nếu gói đến từ giao diện nằm trên **đường ngược ngắn nhất về nguồn** theo bảng unicast; nếu đến từ giao diện khác, gói bị loại bỏ. Kiểm tra RPF giúp tránh vòng lặp và hạn chế gói trùng lặp trong cây phân phối multicast.

- ↪ *(Xem đầy đủ tại `t6`)* `[ĐẠI DIỆN]` `id:ba50af6b` — Trong định tuyến Multicast, cơ chế **RPF (Reverse Path Forwarding)** được sử dụng để làm gì?
  - ↪ *(Xem đầy đủ tại `t6`)* `[MỞ RỘNG của ba50af6b]` `id:5fd92ded` — Một router nhận cùng một gói multicast từ nguồn S qua hai giao diện: eth1 nằm trên đường ngắn nhất từ router về S, còn…

### `[p12]` Nguyên lý cốt lõi — `mmt_ch3_t06__p12` (1 đại diện + 1 mở rộng)

**Khả năng mở rộng của OSPF:** OSPF không bị giới hạn tối đa 15 hop như RIP, hỗ trợ **VLSM/CIDR** vì LSA mang thông tin mặt nạ mạng, và cho phép chia mạng lớn thành nhiều **area** để giới hạn phạm vi flood LSA, giảm kích thước LSDB cùng khối lượng tính SPF trong từng area.

- ↪ *(Xem đầy đủ tại `p3`)* `[ĐẠI DIỆN]` `id:c32f653c` — Ưu điểm nổi bật của OSPF so với RIP trong mạng doanh nghiệp lớn là gì?
  - ↪ *(Xem đầy đủ tại `p3`)* `[MỞ RỘNG của c32f653c]` `id:67990ae4` — Một doanh nghiệp có đường kính mạng 24 hop, các liên kết có băng thông từ 10 Mbps đến 10 Gbps, cần dùng VLSM/CIDR và ch…

### `[p13]` Nguyên lý cốt lõi — `mmt_ch3_t06__p13` (1 đại diện + 1 mở rộng)

**Đọc bảng định tuyến `netstat -rn`:** Cột Gateway bằng `0.0.0.0` nghĩa là mạng đích **kết nối trực tiếp** qua giao diện ra, không cần next-hop. Cờ **U (Up)** cho biết tuyến đang hoạt động; cờ **G (Gateway)** cho biết đích phải tới qua một gateway/next-hop, nên tuyến trực tiếp thường có `U` nhưng không có `G`.

- ↪ *(Xem đầy đủ tại `t7`)* `[ĐẠI DIỆN]` `id:dabe7274` — Trong bảng định tuyến của hệ điều hành Linux/Unix hiển thị qua lệnh `netstat -rn`, cột `Gateway` có giá trị `0.0.0.0` v…
  - ↪ *(Xem đầy đủ tại `t7`)* `[MỞ RỘNG của dabe7274]` `id:a74212e2` — Trong bảng định tuyến Linux hiển thị bằng lệnh netstat -rn có một dòng: Destination 0.0.0.0, Gateway 10.0.0.1, Genmask…

### `[p14]` Nguyên lý cốt lõi — `mmt_ch3_t06__p14` (1 đại diện + 1 mở rộng)

**So sánh RIPv1 và RIPv2 (classful vs classless):** RIPv1 là giao thức định tuyến phân lớp (classful) không gửi kèm mặt nạ mạng nên không hỗ trợ mạng con độ dài thay đổi; **RIPv2** gửi kèm Subnet Mask trong bản tin cập nhật và không bắt buộc gộp tuyến về biên lớp nên hỗ trợ đầy đủ **VLSM/CIDR** và các mạng con không liên tục.

- ↪ *(Xem đầy đủ tại `t8`)* `[ĐẠI DIỆN]` `id:dbf3765f` — Vì sao giao thức định tuyến **RIPv2** hỗ trợ chia mạng con có độ dài mặt nạ thay đổi (**VLSM / CIDR**), trong khi **RIP…
  - ↪ *(Xem đầy đủ tại `t8`)* `[MỞ RỘNG của dbf3765f]` `id:f0c4324a` — Hai LAN 10.10.1.0/24 và 10.20.1.0/24 nối qua mạng 192.168.1.0/30, các router đã chạy RIPv2 nhưng chỉ quảng bá mạng 10.0…

### `[p15]` Nguyên lý cốt lõi — `mmt_ch3_t06__p15` (1 đại diện + 1 mở rộng)

**Phương trình cập nhật Bellman-Ford (MMT.pdf Mục 5.5.2, tr. 207):** Chi phí nhỏ nhất từ nút $x$ tới đích $y$ qua các láng giềng trực tiếp $v \in N(x)$ được tính bằng $D_{xy} = \min_{v \in N(x)} \{c_{xv} + D_{vy}\}$. Khi nhận vector khoảng cách mới từ láng giềng $z$, nút $x$ cập nhật: $D_{xy} = \min\{D_{xy},\; c_{xz} + D_{zy}\}$.

- `[ĐẠI DIỆN]` (id:`0b6f16cb` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p15`])
  **Câu hỏi:** Trong định tuyến Distance Vector (phương trình Bellman-Ford, `MMT.pdf` Mục 5.5.2), Router $x$ có 3 láng giềng trực tiếp $u, v, w$ với chi phí liên kết $c_{xu} = 3$, $c_{xv} = 6$, $c_{xw} = 2$. Các láng giềng báo khoảng cách tới mạng đích $y$ lần lượt là $D_{uy} = 7$, $D_{vy} = 2$, $D_{wy} = 9$. Chi phí nhỏ nhất $D_{xy}$ và nút chặng kế (next-hop) mà $x$ chọn là gì?
  - A. $D_{xy} = 10$, đi qua $u$.
  - B. $D_{xy} = 8$, đi qua $v$. ✅
  - C. $D_{xy} = 11$, đi qua $w$.
  - D. $D_{xy} = 2$, đi qua $v$.
  - *Giải thích:* Đáp án đúng: Áp dụng Bellman-Ford: $D_{xy} = \min\{3+7,\; 6+2,\; 2+9\} = \min\{10, 8, 11\} = 8$, chọn next-hop là $v$. | Áp dụng Bellman-Ford: $D_{xy} = \min\{3+7,\; 6+2,\; 2+9\} = \min\{10, 8, 11\} = 8$, chọn next-hop là $v$.
  - `[MỞ RỘNG của 0b6f16cb]` (id:`c26250fd` · diff:`medium` · type:`calculation` · tier:`tier1` · neo:[`p15`])
    **Câu hỏi:** Trong định tuyến Distance Vector theo phương trình Bellman-Ford, router $x$ có ba láng giềng $u, v, w$ với chi phí liên kết $c_{xu}=4$, $c_{xv}=2$, $c_{xw}=5$. Các láng giềng báo khoảng cách tới đích $y$ lần lượt là $D_{uy}=3$, $D_{vy}=8$, $D_{wy}=4$. Chi phí nhỏ nhất $D_{xy}$ và next-hop mà $x$ chọn là gì?
    - A. $D_{xy}=10$, đi qua $v$.
    - B. $D_{xy}=9$, đi qua $w$.
    - C. $D_{xy}=7$, đi qua $u$. ✅
    - D. $D_{xy}=3$, đi qua $u$.
    - *Giải thích:* Đáp án đúng: Đúng: qua $u$ tốn $4+3=7$, nhỏ nhất trong ba đường.

### `[p16]` Nguyên lý cốt lõi — `mmt_ch3_t06__p16` (2 đại diện + 1 mở rộng)

**Định tuyến liên hệ tự trị BGP (Border Gateway Protocol):** Giao thức EGP chuẩn của Internet chạy trên **TCP cổng 179**, dùng thuật toán **Path Vector** (quảng bá kèm danh sách các AS đã đi qua trong thuộc tính `AS-PATH` và `NEXT-HOP` để chống vòng lặp định tuyến và áp đặt chính sách giữa các ISP; phân biệt eBGP giữa các AS và iBGP trong cùng AS).

- `[ĐẠI DIỆN]` (id:`725c057a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p16`])
  **Câu hỏi:** Giao thức định tuyến ngoại miền chuẩn của Internet **BGP (Border Gateway Protocol)** sử dụng thuật toán định tuyến nào, chạy trên giao thức tầng giao vận nào và dùng thuộc tính nào để phát hiện/chống vòng lặp giữa các Hệ tự trị (AS)?
  - A. Link State; chạy trực tiếp trên IP Protocol `89`; dùng giá trị `TTL` để phát hiện vòng lặp.
  - B. Distance Vector; chạy trên UDP cổng `520`; dùng giới hạn tối đa `15 hop` để phát hiện vòng lặp.
  - C. Path Vector; chạy trên TCP cổng `179`; dùng thuộc tính `AS-PATH` để phát hiện vòng lặp. ✅
  - D. Path Vector; chạy trên UDP cổng `179`; dùng trường `Fragment Offset` để phát hiện vòng lặp.
  - *Giải thích:* Đáp án đúng: BGP là giao thức EGP dùng thuật toán Path Vector, chạy tin cậy trên TCP cổng 179. Nếu một AS thấy số AS của chính mình trong AS-PATH thì loại bỏ tuyến để chống vòng lặp. | BGP là giao thức EGP dùng thuật toán Path Vector, chạy tin cậy trên TCP cổng 179. Nếu một AS thấy số AS của chính mình trong AS-PATH thì loại bỏ tuyến để chống vòng lặp.
  - `[MỞ RỘNG của 725c057a]` (id:`24f1eb17` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p16`])
    **Câu hỏi:** Router biên của AS65001 nhận qua phiên BGP đã thiết lập tin cậy quảng bá tới 203.0.113.0/24 với AS-PATH = [65010, 65020, 65001]. Router nên xử lý thế nào và điều này phản ánh đặc điểm nào của BGP?
    - A. Chấp nhận tuyến vì AS-PATH càng dài càng được ưu tiên, đồng thời BGP dùng UDP cổng 520 và giới hạn tối đa 15 hop để tránh vòng lặp.
    - B. Từ chối tuyến vì AS-PATH chứa chính AS65001; đây là Path Vector, chạy trên TCP cổng 179 và dùng AS-PATH để phát hiện vòng lặp. ✅
    - C. Chấp nhận tuyến nhưng giảm TTL xuống 0, đồng thời BGP dùng Link State, chạy trực tiếp trên IP và dùng bản đồ topo để tránh vòng lặp.
    - D. Từ chối tuyến vì số hop đã vượt quá 15, đồng thời BGP dùng Distance Vector, chạy trên UDP cổng 179 và dùng Fragment Offset để tránh vòng lặp.
    - *Giải thích:* Đáp án đúng: Đúng: AS-PATH chứa AS65001 cho thấy tuyến đã vòng lại AS của router.
- ↪ *(Xem đầy đủ tại `p7`)* `[ĐẠI DIỆN]` `id:b873cfb5` — Phân loại nào sau đây ĐÚNG về hai nhóm giao thức định tuyến nội miền (**IGP** - Intradomain) và ngoại miền (**EGP** - I…

---

## 4.7. Bảo mật tầng mạng (IPsec)

- **`topic_id`:** `mmt_ch3_t07` · **`topic` (tên chuẩn DB):** `Bảo mật tầng mạng (IPsec)` · **Blocks:** 14

### `[f1]` Công thức & Bảng quy tắc nhanh — `mmt_ch3_t07__f1` (1 đại diện + 1 mở rộng)

| Thành phần IPsec | Đặc điểm cốt lõi cần nhớ |
| --- | --- |
| `AH` (Protocol `51`) | Xác thực + Toàn vẹn + Chống phát lại (**không** mã hóa) |
| `ESP` (Protocol `50`) | Mã hóa + Xác thực + Toàn vẹn + Chống phát lại |
| `Transport Mode` | Chỉ bảo vệ payload tầng trên (Host ↔ Host) |
| `Tunnel Mode` | Đóng gói toàn bộ gói IP gốc (VPN Gateway ↔ Gateway) |

**3 hành động của SPD:** `Discard` (hủy) · `Bypass` (bỏ qua IPsec) · `Apply` (áp dụng SA trong SAD).

**Thành phần IKE (MMT.pdf):** `Oakley + SKEME + ISAKMP`  |  IKE thương lượng SA → AH/ESP bảo vệ dữ liệu.

- `[ĐẠI DIỆN]` (id:`68154dbe` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
  **Câu hỏi:** Trong tiêu đề IPv4, trường `Protocol` nhận giá trị nào cho **ESP** và **AH**?
  - A. ESP: 6; AH: 17.
  - B. ESP: 51; AH: 50.
  - C. ESP: 80; AH: 443.
  - D. ESP: 50; AH: 51. ✅
  - *Giải thích:* Đáp án đúng: Đúng: ESP được nhận diện bằng Protocol 50 và AH bằng Protocol 51 trong tiêu đề IPv4.
  - `[MỞ RỘNG của 68154dbe]` (id:`520fe6f7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`f1`, `p2`])
    **Câu hỏi:** Khi phân tích một gói IPv4 có AH, trường Next Header trong tiêu đề AH cho biết điều gì?
    - A. Độ dài toàn bộ gói IPv4, tính theo đơn vị byte.
    - B. Địa chỉ IP đích của gói tin sau khi được đóng gói.
    - C. Giao thức của phần dữ liệu nằm ngay sau tiêu đề AH. ✅
    - D. Số thứ tự dùng để chống phát lại các gói tin AH.
    - *Giải thích:* Đáp án đúng: Đúng: Next Header chỉ giao thức của phần dữ liệu tiếp theo sau AH.

### `[p1]` Nguyên lý cốt lõi — `mmt_ch3_t07__p1` (0 đại diện + 1 mở rộng)

IPsec là tập hợp các giao thức do IETF thiết kế hoạt động ở **Tầng Mạng** (hỗ trợ cả IPv4 và IPv6), cung cấp dịch vụ xác thực nguồn, bảo vệ toàn vẹn, chống phát lại (anti-replay) và mã hóa bí mật cho gói tin IP.

- *Câu mở rộng gắn riêng vào block này (câu đại diện nằm ở block khác):*
  - `[MỞ RỘNG của 68154dbe]` (id:`109235ad` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p1`])
    **Câu hỏi:** Một chi nhánh gửi gói tin qua Internet tới trụ sở và yêu cầu cả mã hóa toàn bộ gói IP gốc lẫn xác thực tính toàn vẹn; cấu hình IPsec nào đáp ứng đúng yêu cầu này?
    - A. AH ở chế độ transport, vì AH mã hóa payload và giữ nguyên header IP gốc.
    - B. ESP ở chế độ transport, vì ESP mã hóa toàn bộ gói IP gốc kể cả header.
    - C. ESP ở chế độ tunnel, vì ESP mã hóa gói IP gốc và đóng gói trong header IP mới. ✅
    - D. AH ở chế độ tunnel, vì AH mã hóa gói IP gốc và đóng gói trong header IP mới.
    - *Giải thích:* Đáp án đúng: Đúng: ESP tunnel mã hóa gói IP gốc và dùng header IP mới để định tuyến.

### `[t1]` Bẫy thi thường gặp — `mmt_ch3_t07__t1` (2 đại diện + 2 mở rộng)

Nhầm IPsec AH có mã hóa dữ liệu bí mật — chỉ có **ESP** mới mã hóa dữ liệu; AH chỉ xác thực và bảo vệ toàn vẹn.

- `[ĐẠI DIỆN]` (id:`54c6c8c8` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** Trong bộ giao thức bảo mật tầng mạng IPsec (Mục 5.7 Giáo trình), sự khác biệt cốt lõi giữa hai giao thức AH và ESP là gì?
  - A. AH chỉ xác thực và bảo vệ toàn vẹn; ESP cung cấp cả mã hóa bí mật lẫn xác thực. ✅
  - B. AH mã hóa dữ liệu tầng Ứng dụng; ESP chỉ đổi địa chỉ IP nguồn/đích.
  - C. AH chỉ hỗ trợ IPv6; ESP chỉ hỗ trợ IPv4 và không có tính toàn vẹn.
  - D. Cả AH và ESP đều không có cơ chế chống phát lại gói tin (anti-replay).
  - *Giải thích:* Đáp án đúng: Đúng: AH xác thực nguồn, bảo vệ toàn vẹn và chống phát lại nhưng không mã hóa; ESP bổ sung mã hóa bí mật bên cạnh xác thực và toàn vẹn.
  - `[MỞ RỘNG của 54c6c8c8]` (id:`f47ddea3` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một quản trị viên cần phát hiện việc sửa đổi địa chỉ nguồn/đích trong header IP, đồng thời payload vẫn có thể đọc ở dạng rõ. Giao thức IPsec nào phù hợp và vì sao?
    - A. ESP chế độ transport, vì ESP xác thực toàn bộ header IP bên ngoài và để payload ở dạng rõ để kiểm tra.
    - B. ESP chế độ tunnel, vì ESP xác thực header IP bên ngoài mới tạo và không mã hóa gói IP gốc bên trong.
    - C. AH, vì AH xác thực payload cùng các trường bất biến của header IP nhưng không mã hóa dữ liệu truyền. ✅
    - D. AH, vì AH mã hóa payload để giữ bí mật và chỉ xác thực header IP khi gói tin đi qua thiết bị NAT.
    - *Giải thích:* Đáp án đúng: Đúng: ICV của AH bao phủ payload và các trường bất biến của header IP, nhưng không tạo tính bí mật.
- `[ĐẠI DIỆN]` (id:`6f7c337a` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
  **Câu hỏi:** So với **AH**, dịch vụ nào **ESP** có thể cung cấp thêm trong IPsec?
  - A. Xác thực nguồn gốc và toàn vẹn, nhưng không mã hóa nội dung dữ liệu được bảo vệ.
  - B. Mã hóa để giữ bí mật nội dung, ngoài xác thực/toàn vẹn khi dùng thuật toán phù hợp. ✅
  - C. Chống phát lại bằng số thứ tự, nhưng không xác thực tính toàn vẹn của dữ liệu.
  - D. Hoạt động ở Tunnel Mode, nhưng không hoạt động được ở Transport Mode đầu-cuối.
  - *Giải thích:* Đáp án đúng: Đúng: điểm vượt trội của ESP là mã hóa để giữ bí mật nội dung, đồng thời vẫn có thể xác thực và bảo vệ toàn vẹn.
  - `[MỞ RỘNG của 6f7c337a]` (id:`06b3c65e` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p2`, `t1`])
    **Câu hỏi:** Một quản trị viên cần truyền dữ liệu qua Internet sao cho kẻ nghe lén không đọc được nội dung payload, đồng thời vẫn phát hiện được dữ liệu bị sửa đổi. Cấu hình IPsec nào đáp ứng yêu cầu này?
    - A. Chỉ dùng AH, vì AH mã hóa payload và xác thực các trường cố định của tiêu đề IP.
    - B. Chỉ dùng AH, vì AH che giấu payload nhưng không kiểm tra tính toàn vẹn của dữ liệu.
    - C. Dùng ESP với thuật toán mã hóa, kết hợp cơ chế xác thực toàn vẹn phù hợp. ✅
    - D. Dùng ESP với thuật toán NULL, vì thuật toán này vẫn mã hóa payload một cách hiệu quả.
    - *Giải thích:* Đáp án đúng: Đúng: ESP mã hóa payload và có thể kèm xác thực toàn vẹn.

### `[p2]` Nguyên lý cốt lõi — `mmt_ch3_t07__p2` (3 đại diện + 3 mở rộng)

Hai giao thức bảo mật cốt lõi: **AH (Authentication Header — Protocol 51)** chỉ xác thực nguồn và bảo vệ toàn vẹn dữ liệu (**KHÔNG mã hóa**); **ESP (Encapsulating Security Payload — Protocol 50)** cung cấp **cả mã hóa bảo mật lẫn xác thực/toàn vẹn**.

- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:54c6c8c8` — Trong bộ giao thức bảo mật tầng mạng IPsec (Mục 5.7 Giáo trình), sự khác biệt cốt lõi giữa hai giao thức AH và ESP là g…
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 54c6c8c8]` `id:f47ddea3` — Một quản trị viên cần phát hiện việc sửa đổi địa chỉ nguồn/đích trong header IP, đồng thời payload vẫn có thể đọc ở dạn…
- ↪ *(Xem đầy đủ tại `f1`)* `[ĐẠI DIỆN]` `id:68154dbe` — Trong tiêu đề IPv4, trường `Protocol` nhận giá trị nào cho **ESP** và **AH**?
  - ↪ *(Xem đầy đủ tại `f1`)* `[MỞ RỘNG của 68154dbe]` `id:520fe6f7` — Khi phân tích một gói IPv4 có AH, trường Next Header trong tiêu đề AH cho biết điều gì?
- ↪ *(Xem đầy đủ tại `t1`)* `[ĐẠI DIỆN]` `id:6f7c337a` — So với **AH**, dịch vụ nào **ESP** có thể cung cấp thêm trong IPsec?
  - ↪ *(Xem đầy đủ tại `t1`)* `[MỞ RỘNG của 6f7c337a]` `id:06b3c65e` — Một quản trị viên cần truyền dữ liệu qua Internet sao cho kẻ nghe lén không đọc được nội dung payload, đồng thời vẫn ph…

### `[t2]` Bẫy thi thường gặp — `mmt_ch3_t07__t2` (1 đại diện + 1 mở rộng)

Nhầm Transport Mode dùng cho VPN site-to-site ẩn địa chỉ IP nội bộ — phải dùng **ESP ở chế độ Tunnel Mode**.

- `[ĐẠI DIỆN]` (id:`91c6ee6d` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
  **Câu hỏi:** Để triển khai đường hầm VPN Site-to-Site nối hai chi nhánh qua Internet đảm bảo giữ bí mật toàn bộ gói IP nội bộ, cấu hình IPsec chuẩn là gì?
  - A. Giao thức ESP ở chế độ Tunnel Mode. ✅
  - B. Giao thức AH ở chế độ Transport Mode.
  - C. Giao thức AH ở chế độ Tunnel Mode.
  - D. Giao thức ESP không mã hóa ở chế độ Broadcast.
  - *Giải thích:* Đáp án đúng: Đúng: ESP mã hóa nội dung, còn Tunnel Mode đóng gói toàn bộ gói IP gốc vào gói IP mới, phù hợp với VPN giữa hai gateway chi nhánh.
  - `[MỞ RỘNG của 91c6ee6d]` (id:`c2962891` · diff:`easy` · type:`theory` · tier:`tier1` · neo:[`p3`, `t2`])
    **Câu hỏi:** Hai máy chủ trao đổi trực tiếp với nhau và cần mã hóa phần dữ liệu mang trong gói IP, nhưng vẫn giữ nguyên header IP gốc để định tuyến, không đóng gói toàn bộ gói IP vào một header IP mới. Cấu hình IPsec nào phù hợp?
    - A. Giao thức AH ở chế độ Transport Mode.
    - B. Giao thức ESP ở chế độ Tunnel Mode.
    - C. Giao thức ESP ở chế độ Transport Mode. ✅
    - D. Giao thức AH ở chế độ Tunnel Mode.
    - *Giải thích:* Đáp án đúng: Đúng: ESP mã hóa payload, Transport Mode vẫn giữ header IP gốc.

### `[p3]` Nguyên lý cốt lõi — `mmt_ch3_t07__p3` (2 đại diện + 3 mở rộng)

Hai chế độ hoạt động: **Transport Mode** (chế độ truyền tải — chỉ bảo vệ phần payload của tầng Giao vận, giữ nguyên IP Header gốc, dùng giữa hai máy chủ đầu cuối) và **Tunnel Mode** (chế độ đường hầm — bảo vệ và đóng gói toàn bộ gói IP gốc vào bên trong một gói IP mới, dùng giữa hai gateway để triển khai **VPN Site-to-Site**).

- `[ĐẠI DIỆN]` (id:`22dff731` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
  **Câu hỏi:** **IPsec Transport Mode** khác **Tunnel Mode** ở phạm vi bảo vệ nào?
  - A. Transport bảo vệ cả gói IP gốc rồi bọc tiêu đề mới; Tunnel chỉ bảo vệ phần tải giao vận.
  - B. Transport bảo vệ phần tải, giữ tiêu đề IP gốc; Tunnel bảo vệ cả gói IP gốc, thêm tiêu đề mới. ✅
  - C. Transport chỉ dùng giữa hai cổng ứng dụng; Tunnel chỉ dùng giữa hai địa chỉ MAC kề nhau.
  - D. Transport mã hóa tiêu đề IP nhưng để tải rõ; Tunnel mã hóa tải nhưng không thêm tiêu đề.
  - *Giải thích:* Đáp án đúng: Đúng: Transport chỉ bảo vệ payload và giữ IP Header gốc cho định tuyến, trong khi Tunnel bảo vệ toàn bộ gói gốc rồi thêm IP Header mới ở ngoài.
  - `[MỞ RỘNG của 22dff731]` (id:`0dfe99e1` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Hai chi nhánh kết nối hai mạng LAN qua Internet bằng hai router biên. Yêu cầu là trên Internet chỉ nhìn thấy địa chỉ của hai router biên, không lộ địa chỉ IP nội bộ của máy gửi và máy nhận. Cách triển khai IPsec nào phù hợp?
    - A. Transport mode giữa hai máy đầu cuối, giữ nguyên tiêu đề IP gốc nên địa chỉ nội bộ vẫn lộ trên đường truyền.
    - B. Transport mode giữa hai router biên, chỉ bảo vệ phần tải giao vận và không đóng gói thêm tiêu đề IP mới ở ngoài.
    - C. Tunnel mode giữa hai router biên, đóng gói toàn bộ gói IP gốc trong gói IP mới mang địa chỉ hai router biên. ✅
    - D. Tunnel mode giữa hai máy đầu cuối, loại bỏ tiêu đề IP gốc và thay bằng địa chỉ MAC của hai router biên.
    - *Giải thích:* Đáp án đúng: Đúng vì Tunnel mode đóng gói cả gói IP gốc, còn tiêu đề IP mới chỉ mang địa chỉ hai router biên.
  - `[MỞ RỘNG của 22dff731]` (id:`28090621` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p3`])
    **Câu hỏi:** Một doanh nghiệp triển khai IPsec để bảo vệ lưu lượng giữa hai mạng nội bộ qua Internet, đồng thời cũng dùng IPsec trực tiếp giữa hai máy chủ. Nhận định nào sau đây đúng về cách hai chế độ hoạt động trong các trường hợp này?
    - A. Chế độ Tunnel giữ nguyên tiêu đề IP duy nhất và chỉ chèn tiêu đề AH hoặc ESP ngay sau tiêu đề đó.
    - B. Chế độ Transport tạo thêm một tiêu đề IP ngoài mới để che giấu địa chỉ IP của hai máy đầu cuối.
    - C. Chế độ Tunnel bọc toàn bộ gói IP gốc trong một gói IP mới, phù hợp bảo vệ lưu lượng qua gateway. ✅
    - D. Chế độ Transport chỉ dùng giữa hai gateway biên và không thể áp dụng trực tiếp giữa hai máy chủ.
    - *Giải thích:* Đáp án đúng: Đúng, vì Tunnel Mode đóng gói toàn bộ gói IP gốc và thường được triển khai giữa các gateway.
- ↪ *(Xem đầy đủ tại `t2`)* `[ĐẠI DIỆN]` `id:91c6ee6d` — Để triển khai đường hầm VPN Site-to-Site nối hai chi nhánh qua Internet đảm bảo giữ bí mật toàn bộ gói IP nội bộ, cấu h…
  - ↪ *(Xem đầy đủ tại `t2`)* `[MỞ RỘNG của 91c6ee6d]` `id:c2962891` — Hai máy chủ trao đổi trực tiếp với nhau và cần mã hóa phần dữ liệu mang trong gói IP, nhưng vẫn giữ nguyên header IP gố…

### `[t3]` Bẫy thi thường gặp — `mmt_ch3_t07__t3` (1 đại diện + 1 mở rộng)

Nhầm IKE trực tiếp mã hóa hoặc xác thực từng gói dữ liệu người dùng — IKE chủ yếu xác thực đối tác và thương lượng/thiết lập SA; việc bảo vệ gói IP do **AH/ESP** thực hiện.

- `[ĐẠI DIỆN]` (id:`82bd2533` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
  **Câu hỏi:** Phát biểu nào sau đây **ĐÚNG** về sự phân chia trách nhiệm giữa **IKE** và cặp giao thức **AH / ESP** trong kiến trúc IPsec?
  - A. IKE trực tiếp mã hóa toàn bộ payload của từng gói IP dữ liệu; AH/ESP chỉ dùng để trao đổi khóa Diffie–Hellman ban đầu.
  - B. IKE hoạt động ở tầng Ứng dụng thay thế cho HTTPS; AH/ESP chỉ hoạt động ở tầng Liên kết dữ liệu cho mạng Wi-Fi.
  - C. IKE tự động thay thế cả AH và ESP trong chế độ Tunnel Mode để giảm kích thước tiêu đề gói tin IPsec.
  - D. IKE xác thực đối tác và thương lượng/thiết lập các SA; AH/ESP trực tiếp bảo vệ (mã hóa/xác thực) từng gói tin IP dữ liệu. ✅
  - *Giải thích:* Đáp án đúng: IKE (chạy UDP cổng 500) là giao thức quản lý khóa dùng để thiết lập các SA vào SAD; việc mã hóa/xác thực từng gói dữ liệu thực tế do AH hoặc ESP đảm nhiệm. | IKE (chạy UDP cổng 500) là giao thức quản lý khóa dùng để thiết lập các SA vào SAD; việc mã hóa/xác thực từng gói dữ liệu thực tế do AH hoặc ESP đảm nhiệm.
  - `[MỞ RỘNG của 82bd2533]` (id:`d84d4dc5` · diff:`medium` · type:`trap` · tier:`tier1` · neo:[`t3`])
    **Câu hỏi:** Hai gateway VPN đã thiết lập thành công các SA và đang truyền dữ liệu bằng ESP. Nếu tiến trình IKE trên một gateway tạm ngừng hoạt động ngay sau đó, điều gì sẽ xảy ra?
    - A. Dữ liệu lập tức ngừng truyền vì IKE phải trực tiếp mã hóa từng gói ESP trong suốt phiên.
    - B. Dữ liệu vẫn truyền bằng SA hiện có, nhưng không thể thương lượng lại khi SA hết hạn. ✅
    - C. Dữ liệu vẫn truyền vô thời hạn vì ESP tự động gia hạn khóa và xác thực lại đối tác.
    - D. Dữ liệu tự động chuyển sang AH vì IKE không còn duy trì được chế độ mã hóa của ESP.
    - *Giải thích:* Đáp án đúng: Đúng vì SA hiện có vẫn dùng được, nhưng việc thương lượng SA mới cần IKE.

### `[p4]` Nguyên lý cốt lõi — `mmt_ch3_t07__p4` (3 đại diện + 3 mở rộng)

Cơ chế quản lý & chống phát lại: **Hiệp hội bảo mật SA (Security Association)** là kênh bảo mật **một chiều** xác định bởi 3 tham số `(SPI, IP đích, giao thức AH/ESP)`, lưu trong SAD; **Chính sách bảo mật SP** quy định gói nào áp dụng IPsec, lưu trong SPD. Để chống tấn công phát lại (replay), IPsec dùng **số thứ tự (Sequence Number) kết hợp cửa sổ trượt** tại bên nhận (kích thước mặc định **`64`**; bộ đếm `Sequence Number` dài 32 bit — khi chạm giới hạn $2^{32} - 1$ phải hủy SA cũ và thiết lập SA mới).

- `[ĐẠI DIỆN]` (id:`00e82447` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
  **Câu hỏi:** Cơ chế nào giúp IPsec chống lại tấn công phát lại (Replay Attack) khi kẻ tấn công bắt rồi gửi lặp lại một gói tin IPsec cũ?
  - A. Dùng số thứ tự (Sequence Number) kết hợp cửa sổ trượt tại bên nhận. ✅
  - B. Giảm giá trị Hop Limit/TTL xuống còn 1 trên mọi gói tin đi qua VPN.
  - C. Chuyển toàn bộ lưu lượng sang sử dụng giao thức HTTP không trạng thái.
  - D. Dùng cơ chế Broadcast lặp lại 3 lần trước khi gửi dữ liệu thật.
  - *Giải thích:* Đáp án đúng: Đúng: Mỗi gói IPsec mang Sequence Number tăng dần, bên nhận dùng cửa sổ trượt để nhận biết và loại bỏ gói trùng lặp hoặc quá cũ đã từng xử lý.
  - `[MỞ RỘNG của 00e82447]` (id:`7f9c86d9` · diff:`medium` · type:`theory` · tier:`tier2` · neo:[`p4`])
    **Câu hỏi:** Trong một SA ESP có cửa sổ chống phát lại rộng 32, bên nhận đã xác thực các gói mang số thứ tự từ 100 đến 131. Sau đó, một bản sao có ICV hợp lệ của gói 115 đến lại, rồi gói 132 đến lần đầu. Bên nhận xử lý đúng như thế nào?
    - A. Nhận cả hai gói vì ICV đều hợp lệ; cửa sổ chỉ dùng để sắp xếp lại dữ liệu cho tầng ứng dụng.
    - B. Loại cả hai gói vì số thứ tự nhận được không tăng liên tục đúng một đơn vị so với gói trước.
    - C. Loại gói 115 vì số thứ tự đã được dùng; nhận gói 132 và trượt cửa sổ chống phát lại về phía trước. ✅
    - D. Nhận gói 115 để thay thế bản cũ; loại gói 132 vì nó nằm ngoài biên phải của cửa sổ hiện tại.
    - *Giải thích:* Đáp án đúng: Đúng: số 115 đã xuất hiện nên bị coi là phát lại, còn số 132 mới nên làm cửa sổ trượt tới.
- `[ĐẠI DIỆN]` (id:`35d7e93c` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `p5`])
  **Câu hỏi:** Trong IPsec, **SA** và **IKE** đảm nhiệm vai trò nào?
  - A. SA là thỏa thuận một chiều về thuật toán/khóa/SPI; IKE xác thực và thương lượng để tạo SA. ✅
  - B. SA tự thương lượng khóa qua Internet; IKE là bảng tham số một chiều lưu trong SAD của máy.
  - C. SA đặt tên miền cho cổng VPN; IKE gán địa chỉ MAC cho các gói đi qua đường hầm IPsec.
  - D. SA nén tiêu đề IP để tăng tốc; IKE mã hóa dữ liệu ứng dụng thay cho ESP trong mọi trường hợp.
  - *Giải thích:* Đáp án đúng: Đúng: SA là kênh bảo mật một chiều chứa các tham số như SPI, thuật toán và khóa, còn IKE thực hiện xác thực đối tác và thương lượng để thiết lập các SA đó.
  - `[MỞ RỘNG của 35d7e93c]` (id:`4e102663` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`, `p5`])
    **Câu hỏi:** Hai cổng VPN X và Y dùng IPsec/ESP: lưu lượng X → Y đã được bảo vệ, nhưng chiều Y → X chưa có thỏa thuận bảo mật tương ứng. Nhận định nào đúng?
    - A. Có thể dùng lại nguyên SA của chiều X → Y cho chiều ngược lại, vì mỗi SA luôn áp dụng hai chiều với cùng một SPI.
    - B. Không cần tạo thêm SA cho chiều Y → X, vì IKE sẽ trực tiếp mã hóa dữ liệu thay ESP trong suốt phiên truyền.
    - C. Cần một SA riêng cho chiều Y → X; IKE xác thực hai đầu và thương lượng thuật toán, khóa, SPI để thiết lập SA đó. ✅
    - D. Cần gán lại địa chỉ MAC cho cổng Y trước khi truyền, vì SA chỉ hoạt động khi hai đầu dùng cùng địa chỉ lớp liên kết.
    - *Giải thích:* Đáp án đúng: Đúng vì mỗi chiều cần SA riêng và IKE thiết lập SA thông qua xác thực, thương lượng tham số.
- `[ĐẠI DIỆN]` (id:`99d2c0f2` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
  **Câu hỏi:** Một Hiệp hội bảo mật SA (Security Association) trong IPsec có tính chất hướng nào và được xác định duy nhất bởi bộ ba tham số nào?
  - A. Kênh 1 chiều xác định bởi (SPI, địa chỉ IP đích, giao thức AH/ESP). ✅
  - B. Kênh 2 chiều xác định bởi (MAC nguồn, MAC đích, số cổng TCP).
  - C. Kênh quảng bá xác định bởi (Subnet Mask, Gateway, TTL).
  - D. Kênh 2 chiều xác định bởi (Cookie HTTP, Tên miền DNS, VLAN ID).
  - *Giải thích:* Đáp án đúng: Đúng. SA là kênh bảo mật một chiều, nên giao tiếp hai chiều cần một cặp SA độc lập; mỗi SA được nhận diện bởi SPI, địa chỉ IP đích và giao thức AH hoặc ESP.
  - `[MỞ RỘNG của 99d2c0f2]` (id:`ce84c2f5` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p4`])
    **Câu hỏi:** Hai gateway thiết lập IPsec ESP để bảo vệ lưu lượng hai chiều giữa hai mạng. Cấu hình SA nào đúng để cả hai hướng đều được bảo vệ?
    - A. Dùng một SA hai chiều duy nhất, vì SPI tự động áp dụng cho cả gói đi và gói về.
    - B. Dùng hai SA một chiều riêng biệt, mỗi SA phục vụ một hướng lưu lượng xác định. ✅
    - C. Dùng một SA quảng bá duy nhất, vì ESP tự động sao chép gói tới mọi gateway còn lại.
    - D. Dùng bốn SA một chiều riêng biệt, vì mỗi hướng cần tách riêng AH và ESP bắt buộc.
    - *Giải thích:* Đáp án đúng: Đúng: mỗi SA phục vụ một hướng nên cần hai SA.

### `[t4]` Bẫy thi thường gặp — `mmt_ch3_t07__t4` (1 đại diện + 2 mở rộng)

Nhầm IKE SA với IPsec/Child SA — IKE SA bảo vệ kênh điều khiển IKE, còn Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu.

- `[ĐẠI DIỆN]` (id:`2f939c5d` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`p6`, `t4`])
  **Câu hỏi:** Trong thiết lập IPsec sử dụng IKEv2, sự khác biệt giữa **IKE SA** và **IPsec SA (Child SA)** là gì?
  - A. Child SA bảo vệ kênh điều khiển trao đổi bản tin IKE; IKE SA chứa tham số để AH/ESP mã hóa trực tiếp gói tin dữ liệu người dùng.
  - B. IKE SA chỉ dùng cho chế độ Transport Mode; Child SA chỉ dùng cho chế độ Tunnel Mode trên IPv6.
  - C. IKE SA bảo vệ kênh điều khiển trao đổi bản tin IKE giữa hai đầu; Child SA chứa tham số để AH/ESP bảo vệ lưu lượng dữ liệu người dùng. ✅
  - D. IKE SA và Child SA là hai tên gọi giống nhau của cùng một bảng chính sách lưu trong SPD.
  - *Giải thích:* Đáp án đúng: IKEv2 tách thành 2 lớp SA: IKE SA (tạo ở IKE_SA_INIT) để bảo vệ các thông điệp thương lượng điều khiển của IKE, sau đó mới tạo Child SA (IPsec SA) để AH/ESP bảo vệ dữ liệu thực. | IKEv2 tách thành 2 lớp SA: IKE SA (tạo ở IKE_SA_INIT) để bảo vệ các thông điệp thương lượng điều khiển của IKE, sau đó mới tạo Child SA (IPsec SA) để AH/ESP bảo vệ dữ liệu thực.
  - `[MỞ RỘNG của 2f939c5d]` (id:`a4f040ef` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Hai gateway đã thiết lập IKE SA bằng IKEv2. Khi Child SA hết lifetime và bị xóa nhưng IKE SA vẫn còn, nhận định nào đúng về việc khôi phục lưu lượng ESP giữa hai mạng LAN?
    - A. Phải hủy IKE SA và xác thực lại từ đầu vì Child SA là kênh điều khiển dùng để trao đổi các bản tin IKE.
    - B. Có thể đàm phán Child SA mới qua IKE SA hiện có, nhưng dữ liệu không còn được bảo vệ bởi Child SA đã xóa. ✅
    - C. Dữ liệu vẫn được ESP mã hóa bởi IKE SA vì IKE SA trực tiếp chứa SPI và khóa bảo vệ lưu lượng người dùng.
    - D. Child SA tự khôi phục mà không cần trao đổi vì SPD tự sinh khóa ESP và đồng bộ SPI giữa hai đầu gateway.
    - *Giải thích:* Đáp án đúng: Đúng vì IKE SA còn dùng để tạo Child SA mới, còn ESP phụ thuộc Child SA.
  - `[MỞ RỘNG của 2f939c5d]` (id:`c70e2a58` · diff:`hard` · type:`trap` · tier:`tier1` · neo:[`p6`, `t4`])
    **Câu hỏi:** Trên một gateway, SA thứ nhất gắn với traffic selector LAN-LAN và các SPI của ESP, còn SA thứ hai gắn với danh tính peer và mã hóa các bản tin CREATE_CHILD_SA, INFORMATIONAL. Nếu quản trị viên xóa SA thứ hai, hệ quả nào đúng?
    - A. Chỉ kênh điều khiển bị mất, còn các Child SA vẫn tồn tại độc lập vô hạn và ESP tiếp tục hoạt động như cũ.
    - B. Child SA tự chuyển thành IKE SA mới và tiếp tục mã hóa cả bản tin điều khiển lẫn lưu lượng dữ liệu LAN.
    - C. Các Child SA liên kết bị xóa theo IKE SA, nên lưu lượng ESP qua tunnel dừng cho tới khi thiết lập lại. ✅
    - D. IKE SA tự chuyển thành Child SA dự phòng và tiếp tục bảo vệ dữ liệu bằng traffic selector đã thỏa thuận.
    - *Giải thích:* Đáp án đúng: Đúng vì Child SA phụ thuộc vào IKE SA đã tạo và quản lý nó.

### `[p5]` Nguyên lý cốt lõi — `mmt_ch3_t07__p5` (1 đại diện + 1 mở rộng)

**IKE (Internet Key Exchange):** Là giao thức quản lý khóa và điều khiển của IPsec, thường chạy trên **UDP cổng 500** (khi có NAT-T dùng UDP cổng 4500). IKE **xác thực danh tính đối tác** bằng khóa chia sẻ trước (PSK), chứng thư số/chữ ký số hoặc EAP; đồng thời thương lượng thuật toán mã hóa/xác thực, trao đổi khóa bằng Diffie–Hellman, thống nhất SPI, thời gian sống của SA và các tham số bảo vệ lưu lượng.

- ↪ *(Xem đầy đủ tại `p4`)* `[ĐẠI DIỆN]` `id:35d7e93c` — Trong IPsec, **SA** và **IKE** đảm nhiệm vai trò nào?
  - ↪ *(Xem đầy đủ tại `p4`)* `[MỞ RỘNG của 35d7e93c]` `id:4e102663` — Hai cổng VPN X và Y dùng IPsec/ESP: lưu lượng X → Y đã được bảo vệ, nhưng chiều Y → X chưa có thỏa thuận bảo mật tương…

### `[p6]` Nguyên lý cốt lõi — `mmt_ch3_t07__p6` (1 đại diện + 2 mở rộng)

**Quan hệ IKE–SA:** Sau khi thương lượng thành công, IKE thiết lập **cặp SA một chiều** cho lưu lượng hai hướng và cài các tham số của chúng vào **SAD** để AH/ESP sử dụng khi bảo vệ gói tin. Trong IKEv2, `IKE_SA_INIT` thương lượng thuật toán và trao đổi khóa Diffie–Hellman, `IKE_AUTH` xác thực đối tác và tạo Child SA đầu tiên; `CREATE_CHILD_SA` dùng để tạo thêm hoặc làm mới Child SA. IKEv1 tương ứng gồm Phase 1 thiết lập ISAKMP SA và Phase 2 thiết lập IPsec SA.

- ↪ *(Xem đầy đủ tại `t4`)* `[ĐẠI DIỆN]` `id:2f939c5d` — Trong thiết lập IPsec sử dụng IKEv2, sự khác biệt giữa **IKE SA** và **IPsec SA (Child SA)** là gì?
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 2f939c5d]` `id:a4f040ef` — Hai gateway đã thiết lập IKE SA bằng IKEv2. Khi Child SA hết lifetime và bị xóa nhưng IKE SA vẫn còn, nhận định nào đún…
  - ↪ *(Xem đầy đủ tại `t4`)* `[MỞ RỘNG của 2f939c5d]` `id:c70e2a58` — Trên một gateway, SA thứ nhất gắn với traffic selector LAN-LAN và các SPI của ESP, còn SA thứ hai gắn với danh tính pee…

### `[p7]` Nguyên lý cốt lõi — `mmt_ch3_t07__p7` (1 đại diện + 1 mở rộng)

**Cơ chế tra cứu SPD (MMT.pdf tr. 227–228):** Gồm Outbound SPD (gói đi) và Inbound SPD (gói đến); mỗi gói được tra theo chỉ mục 6 thành phần (*6-tuple*) để quyết định 1 trong **3 hành động**: **Discard** (loại bỏ), **Bypass** (bỏ qua không áp dụng IPsec), hoặc **Apply** (áp dụng bảo mật theo SA trong SAD).

- `[ĐẠI DIỆN]` (id:`e0afb3be` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
  **Câu hỏi:** Theo Giáo trình `MMT.pdf` (tr. 227–228), khi một gói tin IP được tra cứu trong **Cơ sở dữ liệu Chính sách Bảo mật SPD (Security Policy Database)** của IPsec, ba hành động có thể được quyết định cho gói tin đó là gì?
  - A. `Discard` (loại bỏ), `Bypass` (bỏ qua không áp dụng IPsec) hoặc `Apply` (áp dụng bảo mật theo SA trong SAD). ✅
  - B. `Encrypt` (mã hóa), `Compress` (nén dữ liệu) hoặc `Fragment` (phân mảnh gói tin IPv4).
  - C. `Forward` (chuyển tiếp), `Flood` (phát tràn) hoặc `Block` (khóa cổng theo giao thức STP).
  - D. `Discover` (tìm kiếm), `Offer` (đề nghị) hoặc `Acknowledge` (xác nhận cấp phát khóa).
  - *Giải thích:* Đáp án đúng: SPD quy định chính sách xử lý cho từng luồng gói tin đi/đến với đúng 3 hành động: Discard (hủy gói), Bypass (cho qua không áp dụng IPsec) và Apply (áp dụng bảo vệ IPsec theo SA trong SAD). | SPD quy định chính sách xử lý cho từng luồng gói tin đi/đến với đúng 3 hành động: Discard (hủy gói), Bypass (cho qua không áp dụng IPsec) và Apply (áp dụng bảo vệ IPsec theo SA trong SAD).
  - `[MỞ RỘNG của e0afb3be]` (id:`9f5b2828` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p7`])
    **Câu hỏi:** Một gateway IPsec xử lý ba luồng: A gửi tới mạng bị cấm, B gửi trong LAN tin cậy và được phép truyền rõ, C gửi tới chi nhánh đối tác và bắt buộc dùng ESP theo SA đã thiết lập. Thứ tự quyết định của SPD đối với A, B, C là gì?
    - A. A: Bypass; B: Discard; C: Apply IPsec theo SA tương ứng.
    - B. A: Apply IPsec theo SA tương ứng; B: Bypass; C: Discard.
    - C. A: Discard; B: Bypass; C: Apply IPsec theo SA tương ứng. ✅
    - D. A: Discard; B: Apply IPsec theo SA tương ứng; C: Bypass.
    - *Giải thích:* Đáp án đúng: Đúng vì A bị loại bỏ, B được truyền rõ và C được áp dụng IPsec theo SA.

### `[p8]` Nguyên lý cốt lõi — `mmt_ch3_t07__p8` (1 đại diện + 1 mở rộng)

**3 giao thức nền tạo nên IKE (MMT.pdf tr. 228):** **Oakley** (tạo khóa), **SKEME** (trao đổi khóa dùng mã hóa khóa công khai xác thực thực thể) và **ISAKMP** (định nghĩa khuôn dạng bản tin chuẩn hóa để thiết lập SA).

- `[ĐẠI DIỆN]` (id:`2f0271be` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`])
  **Câu hỏi:** Theo Mục 5.7 Giáo trình `MMT.pdf` (tr. 228), giao thức trao đổi khóa **IKE (Internet Key Exchange)** trong IPsec được xây dựng kết hợp từ ba giao thức nền nào?
  - A. `RSA`, `AES` và `SHA-256`.
  - B. `Oakley`, `SKEME` và `ISAKMP`. ✅
  - C. `AH`, `ESP` và `GRE`.
  - D. `RIP`, `OSPF` và `BGP`.
  - *Giải thích:* Đáp án đúng: Theo MMT.pdf tr. 228, IKE kết hợp 3 giao thức: Oakley (tạo khóa), SKEME (trao đổi khóa và xác thực khóa công khai) và ISAKMP (khuôn dạng bản tin thiết lập SA). | Theo MMT.pdf tr. 228, IKE kết hợp 3 giao thức: Oakley (tạo khóa), SKEME (trao đổi khóa và xác thực khóa công khai) và ISAKMP (khuôn dạng bản tin thiết lập SA).
  - `[MỞ RỘNG của 2f0271be]` (id:`7f4a69bf` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p8`])
    **Câu hỏi:** Một kỹ sư muốn hiểu vì sao IKE vừa đàm phán được các tham số bảo mật, vừa trao đổi khóa và xác thực hai đầu IPsec. Cách gán vai trò nào cho ba giao thức nền của IKE là đúng?
    - A. ISAKMP cung cấp khung đàm phán, Oakley xác định trao đổi khóa, SKEME hỗ trợ xác thực và làm mới khóa. ✅
    - B. Oakley cung cấp khung đàm phán, SKEME xác định trao đổi khóa, ISAKMP hỗ trợ xác thực và làm mới khóa.
    - C. SKEME cung cấp khung đàm phán, ISAKMP xác định trao đổi khóa, Oakley hỗ trợ xác thực và làm mới khóa.
    - D. ISAKMP xác định trao đổi khóa, SKEME cung cấp khung đàm phán, Oakley hỗ trợ xác thực và làm mới khóa.
    - *Giải thích:* Đáp án đúng: Đúng: đây là cách phân chia vai trò của ISAKMP, Oakley và SKEME trong IKE.

### `[p9]` Nguyên lý cốt lõi — `mmt_ch3_t07__p9` (1 đại diện + 0 mở rộng)

**So sánh cấu trúc AH vs ESP:** **AH** chỉ có tiêu đề (`Next Header, Payload Length, Reserved, SPI, Sequence Number, Authentication Data`) và **xác thực cả các trường bất biến của IP Header bên ngoài**; **ESP** bao bọc phần tải bằng **ESP Header** (`SPI, Sequence Number`), **ESP Trailer** (`Padding, Pad Length, Next Header` — được mã hóa cùng tải) và **ESP Authentication Data** ở cuối, nhưng **không xác thực IP Header bên ngoài** (do đó ESP tương thích với NAT tốt hơn AH).

- `[ĐẠI DIỆN]` (id:`8a59e0e7` · diff:`medium` · type:`theory` · tier:`tier1` · neo:[`p9`])
  **Câu hỏi:** Vì sao giao thức IPsec ESP tương thích với NAT tốt hơn AH, và kích thước mặc định của cửa sổ trượt chống phát lại (anti-replay window) trong IPsec là bao nhiêu?
  - A. ESP không xác thực IP Header bên ngoài (NAT đổi IP không làm hỏng xác thực); cửa sổ trượt mặc định là 64 ✅
  - B. AH mã hóa cả IP Header bên ngoài; cửa sổ trượt mặc định là 16
  - C. ESP chạy trên TCP cổng 443; cửa sổ trượt mặc định là 128
  - D. AH không có số thứ tự Sequence Number; cửa sổ trượt mặc định là 32
  - *Giải thích:* **AH** xác thực cả các trường bất biến của IP Header bên ngoài nên khi NAT sửa IP sẽ làm hỏng giá trị xác thực. **ESP** không xác thực IP Header bên ngoài nên tương thích NAT tốt hơn. Cửa sổ chống phát lại mặc định trong IPsec là **64**.
