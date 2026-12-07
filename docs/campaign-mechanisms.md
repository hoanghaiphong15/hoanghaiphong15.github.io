# Các cơ chế backend đã áp dụng trong Campaign SCCK

Hoàng Hải Phòng · Backend Development

Rà lại source PHP tại candidate lịch sử đã được kiểm chứng ngày 07/12/2026, đồng thời đối chiếu các testcase trong JUnit đã lưu. Đây là lượt đọc source và đọc receipt; không phải chạy lại backend. Các ca kiểm bằng fixture/Kernel, fault injection, MariaDB hoặc Redis local được giữ đúng phạm vi.

## Bảng tổng hợp

| Cơ chế | Kết quả rà | Đã áp dụng như thế nào |
|---|---|---|
| Transaction | Đã áp dụng trong phạm vi rà | Ghi dữ liệu nghiệp vụ và audit trong một transaction; repository từ chối ghi khi không có transaction. |
| Row lock | Đã áp dụng trong phạm vi rà | SELECT FOR UPDATE ở repository và khóa Campaign trước các thao tác cần bảo vệ. |
| Idempotency | Đã áp dụng trong phạm vi rà | Operation key + fingerprint actor/source, UNIQUE ở database, đối chiếu replay sau rollback khi va chạm đúng constraint. |
| Optimistic concurrency / version guard | Đã áp dụng trong phạm vi rà | Approval bắt buộc expected_version hợp lệ; UPDATE dùng version và state hiện tại để phát hiện xung đột. |
| Database constraints | Đã áp dụng trong phạm vi rà | UNIQUE cho public ID, code, operation key và các cặp Campaign–Shop, Campaign–Staff. |
| Input validation | Đã áp dụng trong phạm vi rà | Kiểm kiểu và miền số trước cast; kiểm danh sách SKU, UTF-8 và giới hạn tên theo contract. |
| Authorization & scope | Đã áp dụng trong phạm vi rà | Policy theo role/action kết hợp assignment, creator và Shop scope; allowed_actions phản ánh quyền tương ứng. |
| State machine | Đã áp dụng trong phạm vi rà | Máy trạng thái Campaign và policy vòng đời Promotion; kiểm đúng bước Legal/Finance, không tự duyệt và trạng thái nguồn. |
| Audit trail | Đã áp dụng trong phạm vi rà | Ghi actor/action/outcome/detail/thời điểm cùng transaction với thay đổi ở các luồng đã rà. |
| Timeout, retry & backoff | Áp dụng một phần | Retry transaction có giới hạn ở luồng duplicate; job heartbeat có tries và timeout. |
| Rate limiting | Đã áp dụng trong phạm vi rà | Giới hạn theo credential/principal/route; bucket riêng cho xác thực thất bại; trả lỗi phù hợp khi limiter không sẵn sàng. |
| Observability | Áp dụng một phần | Correlation ID trên request/response, log hạ tầng có lọc thông tin, heartbeat scheduler/worker và command inventory. |
| Transactional outbox | Chưa xác nhận triển khai | Không tìm thấy publisher/outbox nghiệp vụ hoạt động trong app/routes/config/migrations thuộc phạm vi rà. |
| Event inbox / consumer deduplication | Chưa xác nhận triển khai | Nhân bản có idempotency riêng, nhưng không đồng nghĩa đã có event inbox hoặc business consumer. |

## Kinh nghiệm thực tế tôi có thể trình bày

Từ tình huống nhân bản mã ưu đãi, tôi kết nối validation với vòng đời dữ liệu, đọc bằng chứng race/replay và kiểm số bản ghi cùng audit sau thao tác. Ở luồng duyệt và phân quyền, tôi đối chiếu policy với version, assignment và kết quả no-write khi bị từ chối. Những việc này giúp tôi hiểu cơ chế qua quy tắc được bảo vệ, thay vì chỉ liệt kê tên công nghệ.

Đóng góp trực tiếp có ví dụ trước–sau rõ nhất là lỗi dữ liệu biên khi nhân bản và regression liên quan. Các cơ chế khác được trình bày như kinh nghiệm thực hành, rà soát và phân tích trong dự án có hỗ trợ AI; không hàm ý tôi tự thiết kế hoặc triển khai toàn bộ cơ chế.

## Transaction

**Trạng thái:** Đã áp dụng; có kiểm chứng rollback local.

Ghi dữ liệu nghiệp vụ và audit trong một transaction; repository từ chối ghi khi không có transaction.

**Kinh nghiệm:** Hiểu ranh giới transaction, rà tính nguyên tử và đọc ca fault injection để xác nhận không ghi dở dang.

**Giới hạn:** Ca lỗi audit được chủ động tiêm trong test local; không suy ra mọi transaction của hệ thống đều đã được kiểm.

**Bằng chứng test local đã đọc:** `StaffPo040507RegressionTest`, `CanonicalBaselineHttpFeatureTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Row lock

**Trạng thái:** Đã áp dụng; có kiểm chứng đồng thời local.

SELECT FOR UPDATE ở repository và khóa Campaign trước các thao tác cần bảo vệ.

**Kinh nghiệm:** Phân tích thứ tự khóa và kết quả hai reviewer tranh cùng hồ sơ; kiểm chỉ một thay đổi được chấp nhận.

**Giới hạn:** Test dùng process/kết nối MariaDB riêng trong môi trường local; không phải đo tải hoặc chứng minh không còn deadlock.

**Bằng chứng test local đã đọc:** `ApprovalDecisionConcurrencyTest`, `ApprovalDecisionConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Idempotency

**Trạng thái:** Đã áp dụng; có replay và race test local.

Operation key + fingerprint actor/source, UNIQUE ở database, đối chiếu replay sau rollback khi va chạm đúng constraint.

**Kinh nghiệm:** Tiếp cận bài toán retry không tạo thêm bản sao; đối chiếu record/audit và nhánh xung đột khác actor/source.

**Giới hạn:** Kết luận cho luồng nhân bản đã rà; không áp mặc định cho mọi endpoint hoặc hệ sự kiện ngoài PHP.

**Bằng chứng test local đã đọc:** `PromotionDuplicateConcurrencyTest`, `PromotionDuplicateConcurrencyTest`, `PromotionDuplicateConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Optimistic concurrency / version guard

**Trạng thái:** Đã áp dụng; có test stale version/đồng thời.

Approval bắt buộc expected_version hợp lệ; UPDATE dùng version và state hiện tại để phát hiện xung đột.

**Kinh nghiệm:** Hiểu khác biệt giữa khóa dòng và bảo vệ phiên bản người dùng đã xem; giữ phản hồi conflict thay vì ghi đè.

**Giới hạn:** Approval bắt buộc expected_version; các mutation khác cần xét điều kiện từng caller. Repository được rà có guard version/state.

**Bằng chứng test local đã đọc:** `ApprovalDecisionConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Database constraints

**Trạng thái:** Đã áp dụng UNIQUE; phạm vi ràng buộc có giới hạn.

UNIQUE cho public ID, code, operation key và các cặp Campaign–Shop, Campaign–Staff.

**Kinh nghiệm:** Nhận biết validation ở ứng dụng cần thêm bảo vệ ở database, đặc biệt trong tình huống race.

**Giới hạn:** Chỉ xác nhận các UNIQUE được đọc; không tuyên bố hệ thống có đầy đủ FOREIGN KEY/CHECK hoặc ràng buộc uniqueness xuyên nhiều bảng.

**Bằng chứng test local đã đọc:** `PromotionDuplicateConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Input validation

**Trạng thái:** Đã áp dụng; có boundary/no-write test local.

Kiểm kiểu và miền số trước cast; kiểm danh sách SKU, UTF-8 và giới hạn tên theo contract.

**Kinh nghiệm:** Trực tiếp gắn với tình huống sửa lỗi nhân bản; kiểm dữ liệu sau tạo và khi chỉnh sửa tiếp.

**Giới hạn:** Một số kiểm qua Kernel/direct service và fixture; không gọi là browser-to-SCCK end-to-end.

**Bằng chứng test local đã đọc:** `PromotionDuplicateInputBoundaryTest`, `ShopRegistrationSkuValidationTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Authorization & scope

**Trạng thái:** Đã áp dụng; có kiểm quyền và no-write local.

Policy theo role/action kết hợp assignment, creator và Shop scope; allowed_actions phản ánh quyền tương ứng.

**Kinh nghiệm:** Đối chiếu yêu cầu nghiệp vụ với API/service/UI projection; phân biệt quyền xem và quyền thao tác.

**Giới hạn:** Các ca Staff sử dụng identity fixture/local Kernel; không xác nhận đăng nhập Staff thật hoặc quyền hiệu lực trên SCCK.

**Bằng chứng test local đã đọc:** `StaffPo040507RegressionTest`, `StaffPo040507RegressionTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## State machine

**Trạng thái:** Đã áp dụng; có policy/transition test local.

Máy trạng thái Campaign và policy vòng đời Promotion; kiểm đúng bước Legal/Finance, không tự duyệt và trạng thái nguồn.

**Kinh nghiệm:** Chuyển nghiệp vụ thành điều kiện có thể kiểm; đồng bộ hành vi thực thi với allowed_actions.

**Giới hạn:** Có transition không đồng nghĩa luồng Go Live đã mở; readiness và feature gate vẫn có hiệu lực.

**Bằng chứng test local đã đọc:** `PolicyCalendarFollowupTest`, `StaffPo040507RegressionTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Audit trail

**Trạng thái:** Đã áp dụng; có kiểm atomicity/no-write local.

Ghi actor/action/outcome/detail/thời điểm cùng transaction với thay đổi ở các luồng đã rà.

**Kinh nghiệm:** Dùng audit như bằng chứng nghiệp vụ; kiểm cả rollback và yêu cầu bị từ chối không tạo audit thành công.

**Giới hạn:** Audit ứng dụng không tự chứng minh kho log bất biến, chống sửa đổi hay chứng nhận tuân thủ.

**Bằng chứng test local đã đọc:** `StaffPo040507RegressionTest`, `PromotionDuplicateConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Timeout, retry & backoff

**Trạng thái:** Đã áp dụng một phần.

Retry transaction có giới hạn ở luồng duplicate; job heartbeat có tries và timeout.

**Kinh nghiệm:** Phân biệt retry an toàn với lặp side effect; đọc ca deadlock được tiêm lỗi và kiểm giới hạn số lần.

**Giới hạn:** Deadlock test là fault injection. Chưa xác nhận exponential backoff, circuit breaker hoặc timeout/retry cho catalog HTTP thật; queue retry_after không phải backoff.

**Bằng chứng test local đã đọc:** `PromotionDuplicateConcurrencyTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Rate limiting

**Trạng thái:** Đã áp dụng; có unit/Redis integration local.

Giới hạn theo credential/principal/route; bucket riêng cho xác thực thất bại; trả lỗi phù hợp khi limiter không sẵn sàng.

**Kinh nghiệm:** Rà chia bucket đúng caller, hành vi từ chối và phục hồi khi storage lỗi.

**Giới hạn:** Một ca outage dùng store giả lập lỗi, ca khác dùng Redis thật. Bucket auth-failure chạy sau xác thực; không mô tả nó như lớp chặn sớm mọi chi phí xác thực hoặc bằng chứng chống DDoS.

**Bằng chứng test local đã đọc:** `CallerRouteThrottleTest`, `RedisInfrastructureTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Observability

**Trạng thái:** Có nền tảng; kiểm chứng một phần.

Correlation ID trên request/response, log hạ tầng có lọc thông tin, heartbeat scheduler/worker và command inventory.

**Kinh nghiệm:** Đọc tín hiệu theo từng thành phần; phân biệt API còn phản hồi với worker/scheduler thực sự hoạt động.

**Giới hạn:** Inventory test có seed heartbeat. Chưa xác nhận end-to-end tracing, metrics/alerting tập trung, lưu log bền vững hoặc giám sát production.

**Bằng chứng test local đã đọc:** `WaveZeroInfrastructureTest`, `WaveZeroInfrastructureTest`. Các testcase được chọn trong receipt đều không có failure/error/skip; số liệu này là lịch sử, không phải lượt chạy mới.

## Transactional outbox

**Trạng thái:** Chưa tìm thấy triển khai nghiệp vụ trong PHP candidate.

Không tìm thấy publisher/outbox nghiệp vụ hoạt động trong app/routes/config/migrations thuộc phạm vi rà.

**Kinh nghiệm:** Biết khi nào cần outbox để nối commit database với việc phát sự kiện; đây là kiến thức mở rộng.

**Giới hạn:** Không dùng mô tả/emulator ở giai đoạn demonstrator để nhận là PHP đã áp dụng; không đưa vào thành tích đã triển khai.

## Event inbox / consumer deduplication

**Trạng thái:** Chưa tìm thấy consumer nghiệp vụ hoạt động trong PHP candidate.

Nhân bản có idempotency riêng, nhưng không đồng nghĩa đã có event inbox hoặc business consumer.

**Kinh nghiệm:** Phân biệt chống trùng request với chống trùng sự kiện giữa nhiều hệ thống.

**Giới hạn:** Không suy rộng thành kiến trúc event-driven đang vận hành. Kết luận giới hạn ở source PHP candidate được rà.

## Cách diễn đạt trong hồ sơ ứng tuyển

> Tham gia phát triển, rà soát và kiểm chứng backend Campaign PHP/Laravel; tiếp cận transaction và audit nguyên tử, khóa dòng/version guard, idempotency và ràng buộc UNIQUE. Đối chiếu phân quyền theo assignment/scope, kiểm thử dữ liệu biên và các nhánh từ chối; đọc bằng chứng race, rollback và rate limiting trong môi trường local.

Không gán transactional outbox, event inbox, distributed tracing hoặc production monitoring thành kinh nghiệm đã triển khai khi chưa có bằng chứng tương ứng.

[Case study Campaign](https://hoanghaiphong15.github.io/campaign.html#mechanism-audit) · [Kỹ thuật và kiến trúc](campaign-engineering.md)
