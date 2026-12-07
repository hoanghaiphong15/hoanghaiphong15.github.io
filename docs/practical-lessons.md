# Những kinh nghiệm thực tiễn tôi học từ Campaign

Điều có giá trị nhất tôi học được là cách kết nối yêu cầu, triển khai và bằng chứng. Một chức năng cần hoạt động đúng và có thể được người khác kiểm tra, hiểu và tiếp tục phát triển.

## Hiểu nghiệp vụ đến từng tình huống

Tôi chuyển yêu cầu thành câu hỏi cụ thể: ai thao tác, trên đối tượng nào, ở trạng thái nào và trong điều kiện nào. Quyền nhìn thấy dữ liệu, quyền thao tác và quyền xuất dữ liệu cần được xác nhận theo từng tình huống. Quyết định đã chốt và giả định còn mở phải được ghi rõ.

## Chuyển backend cần giữ ý nghĩa xử lý

Tôi học cách đối chiếu hợp đồng hành vi giữa các phiên bản: kiểu định danh, ngày nghiệp vụ, lỗi và thời điểm ghi dữ liệu. Một thay đổi nhỏ ở ranh giới dữ liệu có thể làm API xử lý khác dù tên trường vẫn giữ nguyên.

## Dữ liệu biên cho thấy vấn đề khó nhìn thấy

Tên sát giới hạn, chuỗi Unicode và dữ liệu do hệ thống tự sinh là những trường hợp cần quan tâm. Với chức năng tạo hoặc nhân bản, tôi kiểm tiếp việc đọc lại và chỉnh sửa để phát hiện lỗi vòng đời.

## Test cần bảo vệ quy tắc có ý nghĩa

Khi sửa lỗi, tôi ưu tiên tái hiện thất bại trước, rồi dùng cùng test để kiểm tra bản sửa. Ngoài mã HTTP, cần kiểm dữ liệu sau thao tác, dữ liệu nguồn và các tác động không mong muốn.

## Quyền và trạng thái phải được kiểm tra nhất quán

Giao diện, API và tầng dữ liệu phải thống nhất về trạng thái xác thực và quyền. Tôi chú ý cả ca được phép, ca bị từ chối và việc yêu cầu thất bại không làm thay đổi dữ liệu.

## Retry và đồng thời cần cách kiểm riêng

Tôi đặt câu hỏi về yêu cầu lặp, hai tiến trình cùng xử lý và lỗi giữa transaction. Từ đó xác định những điều luôn phải đúng, rồi chọn tầng kiểm thử phù hợp thay vì suy ra từ happy path.

## Migration phải quan tâm đến dữ liệu có sẵn

Tạo schema trên cơ sở dữ liệu trống mới là một tình huống. Nâng cấp dữ liệu, rollback có điều kiện và kiểm tra bảo toàn dữ liệu cũng cần được đưa vào kế hoạch trong môi trường cô lập.

## Kết luận cần đúng phiên bản và môi trường

Tôi học cách gắn kết quả với source thực sự được kiểm, phân biệt thay đổi chưa commit và phiên bản đã chốt. Kết quả local, kiểm chứng tích hợp, review và phê duyệt triển khai mang ý nghĩa khác nhau.

## Review và tài liệu cần đối chiếu hai chiều

Tôi nối từng yêu cầu với cách đáp ứng, rồi rà từng tuyên bố hoàn tất xem đã có căn cứ chưa. Khi quyết định đổi, tài liệu đang có hiệu lực phải được cập nhật để người nhận không đọc phải hướng dẫn mâu thuẫn.

## AI cần mục tiêu và kiểm chứng

Tôi sử dụng AI cùng phạm vi công việc, tiêu chí hoàn thành và bước tiếp theo rõ ràng. Các lời giải thích và đề xuất cần được đối chiếu trên nguồn gốc và kết quả chạy; tự review có giới hạn riêng so với review độc lập.

## Chọn đúng việc trong lúc chờ

Khi một phiên bản đang chờ review, tôi có thể chuẩn bị test intent, checklist tích hợp và tài liệu liên quan. Chạy lại toàn bộ test hoặc sửa source chỉ có ý nghĩa khi có thay đổi, lỗi hoặc câu hỏi mới cần giải quyết.

## Cách tôi áp dụng về sau

1. Làm rõ tình huống và tiêu chí chấp nhận.
2. Tái hiện lỗi và bảo vệ hành vi bằng test phù hợp.
3. Kiểm tra dữ liệu biên, từ chối, retry và thất bại theo rủi ro.
4. Gắn kết quả với đúng phiên bản và môi trường.
5. Bàn giao để người khác có thể kiểm tra và tiếp tục.
6. Báo cáo tiến độ và giới hạn một cách chính xác.

Đây là bản đúc kết nghề nghiệp dành cho portfolio, tổng hợp từ trải nghiệm demonstrator và công việc kiểm chứng local. Các hồ sơ nội bộ và chi tiết kiểm toán được giữ trong phạm vi dự án.

[Case study Campaign](campaign-case-study.md) · [Về portfolio](../README.md)
