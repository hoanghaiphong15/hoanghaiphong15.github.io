# Campaign SCCK — Kết nối nghiệp vụ, backend và kiểm chứng

Tác giả portfolio: **Hoàng Hải Phòng** · Định hướng: Backend Developer.

[Đọc case study đầy đủ trên website](https://hoanghaiphong15.github.io/campaign.html).

## Bối cảnh

Campaign đặt ra bài toán tổ chức chiến dịch và mã ưu đãi cho nhiều nhóm người dùng, gồm Staff, Shop và Buyer. Vòng đời chức năng đi qua những trạng thái như nháp, gửi duyệt và phê duyệt; mỗi thao tác chịu điều kiện về quyền, phạm vi dữ liệu và trạng thái hiện tại.

Hành trình công việc của tôi liên quan đến Campaign Demonstrator, chuyển đổi backend sang PHP, kiểm thử, tiếp nhận phản hồi và chuẩn bị tài liệu tích hợp, bàn giao. Tôi sử dụng AI để hỗ trợ triển khai, rà soát và tổng hợp; đầu ra cần được đối chiếu với yêu cầu và bằng chứng thực thi.

## Những phần việc tôi tập trung

- Làm rõ use case, vai trò, tình huống ngoại lệ và tiêu chí chấp nhận.
- Tham gia xây dựng demonstrator và rà sự thống nhất giữa các bề mặt người dùng.
- Tham gia chuyển đổi backend PHP; đối chiếu API, định danh, ngày nghiệp vụ, dữ liệu và cách báo lỗi.
- Tái hiện lỗi dữ liệu biên, kiểm thử hồi quy và đọc kết quả theo đúng tầng kiểm chứng.
- Tổng hợp phản hồi nghiệp vụ và kỹ thuật, giữ tài liệu hiện hành nhất quán với quyết định đã xác nhận.
- Chuẩn bị hồ sơ bàn giao có thể truy xuất tới source, phiên bản và phạm vi kiểm tra.

## Một tình huống đáng nhớ

Ở chức năng nhân bản mã ưu đãi, tên hợp lệ sát giới hạn có thể vượt giới hạn sau khi hệ thống thêm hậu tố cho bản sao. Thao tác tạo thành công nhưng bước chỉnh sửa tiếp theo lại bị từ chối. Một trường hợp khác liên quan đến cắt chuỗi Unicode theo byte khiến chuỗi không còn hợp lệ.

Cách xử lý tập trung vào tái hiện lỗi trước khi sửa, giữ phép cắt theo ký tự và dành sẵn chỗ cho phần hậu tố. Test hồi quy kiểm tra cả thao tác tạo, đọc lại, chỉnh sửa và sự nguyên vẹn của dữ liệu nguồn.

Bài học tôi rút ra: chức năng tạo thành công chưa đủ; dữ liệu tự sinh phải tiếp tục hợp lệ trong những bước sử dụng sau đó.

## Các nguyên tắc kỹ thuật tôi học được

Checkpoint local ngày 07/12/2026: hai lỗi biên đã được xử lý, 6/6 ca regression tập trung đạt với 105 assertions. Full suite của dự án ghi nhận 1.212 tests/12.688 assertions, 0 failure/error/skip trong mỗi lượt PHPUnit và Artisan; không cộng hai lượt thành số test độc lập. Đây là kết quả chung của bộ kiểm thử dự án tại local candidate, không phải số test cá nhân tôi viết hoặc kết luận triển khai production.

### Hợp đồng hành vi trước chi tiết triển khai

Tôi xác định đầu vào hợp lệ, đầu ra, thay đổi dữ liệu và tình huống từ chối trước khi đánh giá một API. Khi chuyển backend, tên endpoint giống nhau chưa chứng minh ý nghĩa xử lý đã tương đương.

### Phân quyền xuyên suốt

Tôi xem xét cùng lúc role, phạm vi đối tượng, assignment và trạng thái. Giao diện cần hiển thị đúng tình trạng xác thực; API cần từ chối truy cập sai phạm vi và bảo đảm yêu cầu bị từ chối không ghi dữ liệu.

### Bằng chứng gắn với phiên bản

Mỗi kết luận cần biết source và môi trường nào đã được kiểm. Kết quả của bản trước cần được đối chiếu trước khi sử dụng cho bản sau. Unit, database integration, HTTP và browser test có mục đích riêng.

### Bàn giao có thể tiếp nối

Tôi nối yêu cầu với phần triển khai và bằng chứng, đồng thời rà chiều ngược lại từ từng câu tuyên bố hoàn tất. Tài liệu cần thể hiện quyết định hiện hành và điều kiện còn mở để người nhận có thể tiếp tục công việc.

## Kỹ thuật, nghiệp vụ và kiến trúc

[Bản phân tích chi tiết](campaign-engineering.md) mở rộng về hai giai đoạn kiến trúc, approval/assignment/Shop, transaction, row lock, optimistic concurrency, idempotency, ngày Việt Nam, validation và ranh giới tích hợp.

## Giá trị của trải nghiệm

Campaign giúp tôi phát triển cách nhìn toàn bộ vòng đời một chức năng, từ ý định nghiệp vụ đến dữ liệu và kiểm chứng. Tôi học cách tiếp nhận review, biến phát hiện thành tình huống kiểm thử và diễn đạt tiến độ đúng với bằng chứng.

Phạm vi trình bày là demonstrator, phát triển và kiểm chứng local, chuẩn bị tích hợp và bàn giao. Những kết quả đó không tự xác nhận nghiệm thu môi trường SCCK hoặc vận hành production.

[Kinh nghiệm thực tiễn](practical-lessons.md) · [Về portfolio](../README.md)
