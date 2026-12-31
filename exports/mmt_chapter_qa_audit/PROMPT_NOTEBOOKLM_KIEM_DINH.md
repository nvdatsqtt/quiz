# PROMPT KIỂM ĐỊNH CHẤT LƯỢNG & ĐỘ PHỦ CÂU HỎI TỪNG CHƯƠNG (NOTEBOOKLM)

## 1. Cách sử dụng (làm việc từng chương 1)
1. Đảm bảo trong NotebookLM đã có nguồn giáo trình gốc `MMT.pdf` (và đề cương GV nếu có).
2. Nạp **1 tệp chương** tương ứng trong thư mục `exports/mmt_chapter_qa_audit/` (không nạp dồn cả 5 chương cùng lúc để AI kiểm định sâu nhất).
3. Dán khối **Prompt Kiểm định** ở mục 2 (thay `<SỐ CHƯƠNG>` và `<TÊN FILE>`).
4. Sau khi duyệt kết quả chương đó, chuyển sang chương tiếp theo.

### Bảng tổng quan 5 tệp chương vừa xuất

| Chương | Tệp Markdown | Chuyên đề | Block có câu / Tổng | Block GAP (0 câu) | Câu ĐD + MR = Tổng | Câu chưa gắn neo |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| Chương 1 | `01_chuong_1_qa_mapping.md` | 8 | 101/101 | **0** | 151 + 176 = **327** | 0 |
| Chương 2 | `02_chuong_2_qa_mapping.md` | 7 | 111/112 | **1** | 133 + 188 = **321** | 0 |
| Chương 3 | `03_chuong_3_qa_mapping.md` | 7 | 99/102 | **3** | 135 + 193 = **328** | 0 |
| Chương 4 | `04_chuong_4_qa_mapping.md` | 7 | 104/107 | **3** | 173 + 228 = **401** | 0 |
| Chương 5 | `05_chuong_5_qa_mapping.md` | 9 | 115/119 | **4** | 199 + 274 = **473** | 0 |

---

## 2. Prompt chuẩn để copy dán vào NotebookLM

```text
Bạn là Chuyên gia Khảo thí & Kiểm định Đề thi đại học môn Mạng Máy tính.
Tôi đã nạp tệp ánh xạ Lý thuyết ↔ Câu hỏi của **Chương <SỐ CHƯƠNG>** (`<TÊN FILE>`) cùng giáo trình gốc `MMT.pdf`.

Hãy thực hiện **kiểm định toàn diện chỉ riêng Chương <SỐ CHƯƠNG>**, đối chiếu trực tiếp với từng `[anchor_code]` / `block_id` trong tệp Markdown và giáo trình `MMT.pdf`.

YÊU CẦU ĐẦU RA GỒM ĐÚNG 5 PHẦN SAU:

### Phần 1: Đánh giá Độ phủ Lý thuyết (GAP Analysis)
- Liệt kê TẤT CẢ các block đang bị **GAP (0 câu hỏi)** và các block chỉ có câu dễ/nhớ máy móc nhưng **chưa có câu hiểu bản chất / bẫy thi / tính toán** (nếu áp dụng).
- Phân loại mức độ ưu tiên:
  - **[P0 - Bắt buộc bổ sung]**: Nguyên lý trọng tâm, công thức tính toán hoặc bẫy thi hay ra đề.
  - **[P1 - Nên bổ sung]**: Khái niệm phân biệt dễ nhầm, biến thể vận dụng.
  - **[P2 - Có thể bỏ qua]**: Nội dung nền phụ hoặc đã được kiểm tra gián tiếp qua block khác.
- Trình bày dạng bảng: `| Chuyên đề | block_id | [anchor_code] | Mức ưu tiên | Lý do / Lỗ hổng kiểm tra |`

### Phần 2: Kiểm định Chất lượng Câu hỏi Hiện có (Lọc lỗi & Sửa đáp án)
Chỉ ra cụ thể theo `id:<8 ký tự>` mọi câu hỏi có vấn đề (cả câu `[ĐẠI DIỆN]` lẫn `[MỞ RỘNG]`):
- **Sai kiến thức / Sai đáp án đúng** (bắt buộc trích dẫn bằng chứng từ `MMT.pdf` hoặc công thức).
- **Câu mơ hồ / 2 đáp án đều đúng / Lộ đáp án qua độ dài hoặc từ khóa**.
- **Câu mở rộng bị trùng lặp hoàn toàn** với câu đại diện hoặc lệch mục tiêu kiến thức của cụm.
- **Giải thích (`hint_text`) sai, thiếu công thức, hoặc mâu thuẫn với đáp án đúng**.
- **Đề xuất gán lại `block_id`** nếu câu hỏi hiện đang gắn nhầm block.
Trình bày dạng bảng: `| id8 | Vai trò | Loại lỗi | Mô tả ngắn | Đề xuất sửa cụ thể |`

### Phần 3: Gán mã neo cho các Câu hỏi CHƯA gắn mã neo (nếu tệp có mục này)
- Với mỗi câu trong mục "CHƯA gắn mã neo lý thuyết", chỉ định chính xác `block_id` (1 hoặc tối đa 2 block phù hợp nhất) trong cùng chuyên đề.
- Trình bày dạng bảng: `| id8 | Chuyên đề | block_id đề xuất | Lý do ngắn gọn |`

### Phần 4: Đề xuất BỔ SUNG Câu hỏi Mới (lấp kín mọi GAP P0 & P1)
- Với mỗi block GAP **P0** (và các **P1** quan trọng nhất), soạn mới **1–2 câu hỏi trắc nghiệm 4 phương án A/B/C/D**.
- Yêu cầu chất lượng nghiêm ngặt:
  - Phải bám sát `MMT.pdf` và đúng nội dung block mục tiêu.
  - Các phương án nhiễu hợp lý, **độ dài tương đương** (không để đáp án đúng luôn dài nhất).
  - Đủ định dạng chuẩn để tôi nạp thẳng vào database:
    - `target_block_id`: `<block_id>`
    - `chapter`: `<tên chương chính xác trong tệp>`
    - `topic`: `<tên chuyên đề chính xác trong tệp>`
    - `difficulty`: `easy | medium | hard`
    - `q_type`: `theory | calculation | packet_analysis | trap`
    - `question`: (giữ công thức chuẩn KaTeX `$...$`)
    - `options`: [A, B, C, D]
    - `answer`: <chính xác văn bản đáp án đúng>
    - `hint_text`: <giải thích ngắn gọn 2–4 câu, có công thức/bẫy thi>

### Phần 5: Kết luận & Điểm Chất lượng Chương
- Chấm điểm **Độ phủ lý thuyết (0–10)**, **Độ chính xác đáp án (0–10)**, **Chất lượng câu nhiễu & câu mở rộng (0–10)**.
- Tóm tắt 3 hành động ưu tiên cao nhất cần thực hiện ngay cho Chương <SỐ CHƯƠNG>.
```

---

## 3. Gợi ý thứ tự rà soát
- Nên kiểm định lần lượt: **Chương 1 → Chương 2 → Chương 3 → Chương 4 → Chương 5** (hoặc ưu tiên chương có nhiều block GAP nhất trước).
- Nếu 1 chương quá dài và NotebookLM trả lời bị cắt ngắn ở Phần 4, bạn chỉ cần nhắn tiếp:
  > `Tiếp tục xuất Phần 4 cho các block GAP P0/P1 còn lại từ [mã neo] trở đi theo đúng định dạng trên.`
