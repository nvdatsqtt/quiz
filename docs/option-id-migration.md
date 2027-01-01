# Định danh phương án và lịch sử bất biến (schema 2)

## Phạm vi và trạng thái

Chuyển ngân hàng câu hỏi sang schema quan hệ; API và nghiệp vụ chấm điểm chỉ dùng ID phương án và revision. Không giữ cột text đáp án/phương án hoặc mảng ID song song làm nguồn dữ liệu. Lịch sử thiếu chứng cứ được bảo toàn, không chấm lại. Các bài kiểm tra nhanh lý thuyết tĩnh vẫn là mô hình riêng, không thuộc ngân hàng câu hỏi. Mọi migration dữ liệu là lệnh quản trị có backup, không tự thực hiện trong `initDb`.

## Mô hình dữ liệu

- `questions`: metadata, `id`, `subject_id`, `content_revision` hiện hành. Không có `question`, `options`, `answer`, `option_ids`, `correct_option_id`, `hint_text`, `images` dạng cột nội dung cũ.
- `question_identity_registry` giữ định danh câu ngay cả khi câu đã xóa; `question_identity_tombstones` ngăn dùng lại UUID.
- `question_options(id,question_id)` giữ ID phương án bất biến; một ID chỉ thuộc một câu.
- `question_revisions(question_id,revision)` lưu stem, hint, images, metadata snapshot, `correct_option_id`, `option_count`, hash và thời điểm; ràng buộc FK ghép bảo đảm đáp án đúng thuộc chính revision. `question_revision_options(question_id,revision,option_id,text,position)` lưu text/thứ tự per revision. Revision đã công bố bất biến; thay nội dung tạo revision mới.
- `question_current` và `question_revision_projection` là view dẫn xuất cho writer/import và phục dựng snapshot. Các mảng text hoặc answer trong view chỉ là định dạng nội bộ hiển thị/kiểm tra migration, không tồn tại thành nguồn dữ liệu dư thừa và không dùng để chấm.
- `user_question_attempts`: `selected_option_id`, `question_revision`, `provenance`, `legacy_evidence_json`, `reference_question_revision`, `reference_selected_option_id`; không có `selected_text` trong runtime. Chỉ lưu ID thực của version đã làm được chứng minh; flashcard/bỏ qua có null theo quy định. `legacy_history_migration_archive` giữ nguyên chứng cứ trước migration.
- History dùng ID và revision; bản legacy chưa đủ snapshot có thể dùng `legacy_baseline_reference` riêng khi text khớp duy nhất, kết quả cũ không mâu thuẫn với key; không gán ID revision giả hoặc đổi điểm. UI phân biệt bản tham chiếu và bản thực đã làm. Trường hợp deleted/không khớp/xung đột giữ nguyên ở `legacy_unresolved`.
- `user_quiz_sessions`: phiên JSON v2 với `sessionVersion`, optionIdOrder, revision và snapshot, CAS; tombstone ngăn khôi phục phiên đã xóa. Cache/outbox cũ chỉ migrate nếu nguồn chính xác; không đủ chứng cứ thì giữ và yêu cầu đối chiếu/reload, không ghi đè.
- Đề cá nhân và biến thể mới sử dụng ID riêng, revision, requestId chống tính trùng. Không coi ID của biến thể là ID ngân hàng. Không chấm theo text/index.

## Contract API

`option_schema_version:2`, câu hỏi trả `options:[{id,text}]`, `correct_option_id`, `content_revision`, `content_hash`. Lựa chọn gửi `selectedOptionId` và revision, server xác thực option thuộc revision và key. Sửa phương án gửi ID đang tồn tại khi giữ nghĩa, `null` khi mới/đổi nghĩa; reorder không đổi ID. Editor có thể dùng vị trí tạm để chỉ ra phương án mới trước khi cấp ID, không dùng vị trí làm định danh lịch sử. Writer yêu cầu expected revision/hash, atomic và CAS; client stale nhận 409. Import text chỉ xử lý ở biên hoặc trong migration kiểm chứng, không có fallback text trong chấm điểm runtime.

## Diễn tập với backup production (chỉ bản sao cục bộ)

01/01/2027: snapshot nhất quán 18 bảng, 6.723 bản ghi; restore DB local khớp checksum schema/từng bảng, `quick_check` OK và không vi phạm FK. Migration giữ 2.062 câu/2.820 link lý thuyết; 280 bản sửa MMT kiểm định → 2.342 revision/9.308 ID phương án (gồm ID đã nghỉ). 27 history/486 mục, 869 attempt; tại snapshot có 459 mục history và 842 attempt đủ bằng chứng tham chiếu baseline nhưng **không xác minh bản lịch sử gốc**; 27 mục và 27 attempt unresolved có nguyên chứng cứ. Một phiên v1 chuyển thành v2. Điểm, aggregate và 13 bảng không đổi. Diễn tập restore DB từ trạng thái migrated/fenced về đúng schema và checksum cũ thành công. Snapshot là mốc diễn tập, số liệu thực tại cutover có thể tăng.

## Quy trình cutover

1. Xác nhận tests/lint/HTTP UI local. Không dùng DB production cho demo. Kiểm tra remote main không bị thay bởi developer khác. Giữ backup trong thư mục riêng quyền 0700, file 0600, không commit. Cảnh báo các học viên/thiết bị kết thúc và đồng bộ phiên học; không mở phiên mới trong cửa sổ bảo trì.
2. `node --env-file=<env-bảo-mật> scripts/quiz-db-snapshot.mjs capture <backup.json>` đọc toàn database trong một transaction, tạo checksum; `node scripts/quiz-db-snapshot.mjs restore-local <backup.json> <file.db>` phục hồi file mới, kiểm schema/hash/FK. Không ghi đè file cũ. Không in nội dung tài khoản, token, hoặc dữ liệu cá nhân.
3. `QUIZ_LOCAL_CUTOVER_DB=<file.db> node scripts/quiz-db-cutover.mjs local <backup.json> <patches.json>` diễn tập fresh backup. Kiểm số lượng, hash nội dung, lịch sử/điểm, reference/unresolved, 280 patch, foreign_key_check. Nếu bất kỳ câu/metadata thay đổi sau snapshot, dừng; không ghi đè. `patches.json` phải là bộ 280 được kiểm định; bản ngoài phạm vi chưa được thẩm định thủ công toàn diện.
4. Khi đã xác nhận bảo trì, chạy `QUIZ_CUTOVER_AUTHORIZATION=OWNER_MAINTENANCE_CONFIRMED node --env-file=<env-bảo-mật> scripts/quiz-db-cutover.mjs production <backup.json> <patches.json>`. Lệnh so checksum baseline dưới transaction ghi, migration atomic, giữ điểm, cài marker `quiz_cutover_fence` cùng trigger chặn ghi. Nếu lỗi trước commit toàn bộ rollback; nếu dữ liệu thay đổi sau backup phải tạo snapshot mới, không ép chạy.
5. Merge fast-forward main, push đúng commit đã kiểm thử, theo dõi GitHub deployment/Vercel production success; kiểm API cả 3 môn ID-only, schema/version và health; không coi HTTP homepage 200 là bằng chứng duy nhất. Gỡ maintenance **sau khi** commit/deployment và API đều xác minh bằng `... scripts/quiz-db-cutover.mjs unfreeze-production`. Verify lần nữa, nhắc reload trước học.
6. Nếu deploy lỗi khi fence vẫn còn, không mở ghi. `... scripts/quiz-db-cutover.mjs restore-production <backup.json>` chỉ chạy khi marker/trigger còn hiệu lực; tái lập schema/data và đối chiếu checksum trong transaction, cài fence lại. Khôi phục code qua revert commit thông thường (không force-push) và xác minh deployment cũ trước khi gỡ fence. Nếu đã cho ghi lại, cấm restore ghi đè snapshot cũ vì có thể mất lượt học mới: cần đối soát delta/khôi phục riêng theo phê duyệt. Giữ backup tới khi chủ dự án xác nhận kịch bản chuẩn.

## Lưu ý chất lượng học liệu

1.850 câu Mạng Máy tính đã quét cấu trúc, 280 câu chỉnh/kiểm định đợt 1 (80/49/45/52/54 theo chương). 115 trường hợp key dài vượt trội trong nhóm sửa đã về 0; keyword và Hint V3 đủ 280; 6.720 hoán vị kiểm qua parser. 1.570 câu còn lại chưa kiểm định ngữ nghĩa toàn diện, hai môn ẩn chưa chỉnh nội dung. Migration định danh không đồng nghĩa chất lượng toàn ngân hàng đã đạt 100%.

### Hotfix đồng bộ phiên — 01/01/2027 (kiểm thử cục bộ)

- Triệu chứng: lịch sử đã ghi điểm nhưng DELETE phiên chưa xác nhận; lần mở lại báo local/server khác nhau hoặc cảnh báo giữa phiên.
- Bằng chứng: test trước sửa tái hiện PUT đã commit nhưng mất ACK (timeout/mạng): lần lưu kế tiếp dùng watermark cũ và nhận 409. DELETE cũng dùng watermark cũ. Metadata production đọc giới hạn xác nhận một kết quả 8/10, 32 điểm lúc 12:39:29 GMT+7 và một kết quả 7/7, 28 điểm lúc 12:47:05; phiên dở mới nhất lúc kiểm tra ở câu 4, version 11. Không có log request đầy đủ để khẳng định lần chụp màn hình cụ thể mất ACK.
- Giải pháp: journal một payload PUT chưa xác nhận theo khóa phiên + sessionId trong localStorage, giữ bản snapshot tiến độ riêng. Retry nguyên payload/base trước lần ghi tiếp hoặc DELETE. Khi reload chỉ nâng watermark nếu payload máy chủ trùng chính xác journal của phiên và đúng base+1, lại qua kiểm tra bảo toàn đáp án/snapshot. Không đoán phiên bản, không gộp hai chuỗi tiến độ khác nhau.
- Journal không ghi đè payload pending khác; localStorage hết quota thì giữ trong bộ nhớ đến hết vòng đời tab. DELETE retry đúng tham số khi mạng/5xx, không retry 409. Tombstone cũ được xác nhận idempotent ngay cả khi khóa đã có phiên mới; không xóa phiên mới. Cảnh báo nêu lý do server thay vì 409 chung chung.
- HTTP Next.js local + DB fixture riêng: mất ACK Q4→Q7 được retry 200, xung đột khác thiết bị 409, DELETE sau mất ACK và retry DELETE cũ sau khi tạo phiên mới 200, không mất phiên mới, PUT hồi sinh cũ 409. Không thay đổi schema hay dữ liệu production.
- Độ tin cậy 6/10 (đã kiểm thử tự động và API thật local; cần chủ dự án kiểm tra UI sau triển khai, chưa deploy).
