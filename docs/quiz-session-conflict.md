# Đối chiếu xung đột tiến trình học — thử nghiệm local

## Phạm vi và quy tắc

Tách riêng từ hotfix `20df538`. Không triển khai hay đổi dữ liệu production trong đợt này.
Khi thiết bị và máy chủ khác tiến trình, màn hình xem hai bản gồm thời gian, ID phiên,
ID lịch sử, revision, số lượt trả lời/bỏ qua/đánh giá và chi tiết theo từng snapshot.
Lượt câu hỏi lặp được ghép chỉ khi có duy nhất một ánh xạ thứ tự; không ghép theo tên.
Lựa chọn thủ công cần xác nhận, lưu cả hai bản, đối chiếu CAS local/server và bằng chứng đã ghi.
Không sửa kết quả đã chấm hoặc tự cộng điểm. Bản đã hoàn tất, tombstone hoặc thiếu
định danh lịch sử bị từ chối.

Tự ưu tiên khi cùng phiên, chủ, môn, chế độ, kế hoạch, generation, snapshot/thứ tự,
giữ nguyên mọi đáp án/kết quả/đánh giá/cờ trước đó, thời gian mới hơn và thực sự
có tiến trình tăng. Không kéo dài giờ thi. Không dựa vào số câu hoặc timestamp đơn lẻ.
Máy chủ kiểm tra tương đương trong giao dịch CAS; không ghi đè tự động tại client.
Bản mới có generation riêng; session PUT/DELETE, history POST, stats/SM2/variant
kiểm fence. Payload outbox retired được giữ riêng, không retry lên generation mới.
Bản gốc được lưu ở archive server và backup local. Web Locks khóa thao tác lưu/đối chiếu
cùng key; thiếu Web Locks thì không cho chọn. Cần xuất file backup khi hỗ trợ khôi phục.

## Diễn tập migration và rollout — chưa được phép thực hiện production

1. Kiểm tra trên bản sao cô lập bằng fixture, `migrateSessionConflictSchema(client)`
   tạo hai bảng phụ `quiz_session_resolution_archive`,
   `quiz_session_history_fences` và trigger immutable archive. Migration **không**
   chạy từ initDb; schema cũ không tự đổi khi startup. Có thể gọi lại idempotent.
2. Trước rollout phải nhận phê duyệt riêng, dừng nhận ghi từ các phiên/thiết bị cũ,
   backup và kiểm tra restore đúng `user_quiz_sessions`, `quiz_session_tombstones`,
   `quiz_history`, `user_question_attempts`, `study_feedback`, `study_receipts`,
   archive/fences nếu đã tồn tại, cùng schema liên quan. Không in nội dung học/đáp án
   của người dùng ra log. Dry-run trên bản sao, so sánh count/hash dữ liệu cũ:
   việc chỉ tạo schema phụ không được đổi nội dung lịch sử hoặc điểm.
3. Triển khai đồng thời toàn bộ đường ghi có fence, không để endpoint bản cũ
   tiếp tục ghi vào DB sau khi đã có resolution. Yêu cầu reload tab cũ, đồng bộ/
   sao lưu outbox. Kiểm thử bằng tài khoản fixture: cùng phiên stale watermark
   strict superset, lựa chọn manual, CAS concurrent, retry mất ACK, chọn remote
   từ generation cũ, lịch sử hoàn tất, repeated instance, offline và thi có giờ.
   Kiểm tra chỉ lưu archive/fence đúng scope, không phát sinh điểm hay history mới.
4. Rollback trước khi có resolution: có thể quay về code cũ nếu xác minh chưa
   có fence/phiên đã thay thế; giữ hai bảng phụ. Sau khi đã có resolution:
   **không xóa fence, tombstone, archive hoặc đưa code cũ không kiểm fence vào
   phục vụ**. Đóng ghi và forward-fix. Chỉ restore snapshot nguyên tử trước
   migration khi đã chứng minh không có ghi mới cần bảo toàn và được phép riêng.

## Giới hạn, gate chưa qua

- Hai thiết bị cùng generation còn có khả năng hoàn tất bài thi qua hai POST
  history và stats độc lập. Đã chặn duplicate ID mâu thuẫn và generation retired,
  nhưng không bảo đảm atomic finalization giữa hai endpoint. Cần xử lý đồng
  thời trước khi cam kết toàn diện an toàn, đặc biệt khi repeated rounds có
  chỉ số attempt khác index history đã lọc.
- Tab chạy JavaScript trước tính năng này không tuân thủ Web Lock cục bộ;
  fence server vẫn bảo vệ ghi cũ, nhưng local cache trình duyệt không được
  bảo vệ tuyệt đối trước thao tác ghi tab cũ. Cần reload và kiểm tra outbox.
- UI kiểm thử render fixture qua React/SWC và Next.js + Chrome headless thật
  với hai tab, profile synthetic và SQLite cục bộ: đối chiếu A/B, giữ bản máy
  chủ sau xác nhận, khóa Web Locks giữ nguyên phiên server cho đến khi nhả khóa,
  backup local, cảnh báo quarantine outbox. HTTP fixture kiểm tra auto superset,
  hai lựa chọn thủ công, idempotent adopt remote, chặn PUT/stats/variant/history
  của generation cũ (409), không phát sinh history/attempt/receipt.
  Diễn tập snapshot offline mở trước rồi bank đến muộn: một GET phiên, không
  gọi resolve, generation máy chủ giữ nguyên. Chưa xác minh trên iOS hoặc mọi
  trình duyệt, chưa thử mọi trường hợp hoàn tất đa tab.
- Không tự sửa các phiên legacy không đủ snapshot/định danh. Giữ hai bản
  để đối chiếu thủ công; không cho lựa chọn hoặc merge nếu thiếu bằng chứng.
