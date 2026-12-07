# Campaign SCCK — Kỹ thuật, nghiệp vụ và kiến trúc thực tế

Tác giả portfolio: Hoàng Hải Phòng. Bản tổng hợp phục vụ ứng tuyển, từ công việc phát triển, rà soát và kiểm chứng local đến ngày 07/12/2026. Các nhận định về source PHP được đối chiếu với candidate lịch sử đã kiểm; việc bổ sung báo cáo không chạy lại acceptance backend.

## Hiểu hệ thống qua từng giai đoạn.

### Hai giai đoạn với mục tiêu khác nhau

Demonstrator ban đầu dùng Next.js cho giao diện, FastAPI cho workflow và PostgreSQL cho dữ liệu mô phỏng. SCCK Integration Emulator giúp thử các tình huống nhận diện, catalog, giỏ hàng và sự kiện bằng dữ liệu synthetic. Mục tiêu là làm rõ trải nghiệm và hợp đồng tương tác.

Backend PHP được tổ chức như một modular monolith Laravel: các nhóm Campaign, Approval/Lifecycle, Promotion Code và Shop Registration cùng nằm trong một ứng dụng. MariaDB giữ dữ liệu quan hệ; Redis phục vụ hạ tầng queue, khóa và heartbeat trong phạm vi được cấu hình. Đây là mô hình tôi tìm hiểu và làm việc cùng, không phải một hệ microservices đã triển khai production.

### Đường xử lý và trách nhiệm từng lớp

Ở các đường ghi tiêu biểu, controller tiếp nhận request; middleware và policy kiểm danh tính, quyền và phạm vi; service điều phối nghiệp vụ; repository thực hiện đọc/ghi và khóa dữ liệu. Các lớp chuyển trạng thái, tính toán và projection giúp tách logic khỏi giao thức HTTP.

Controller → service → repository là đường đi tiêu biểu, không phải quy tắc đã áp đồng nhất cho mọi module. Một số đường đọc vẫn dùng Query Builder trực tiếp. Sơ đồ dưới đây là bản khái quát phục vụ giải thích kiến trúc local, không mô tả topology triển khai của SCCK.

```text
HTTP / middleware
  -> Controller / service / policy
  -> Repository / row lock / version guard
  -> MariaDB: business data + audit trong transaction

Redis: queue / lock / heartbeat theo cấu hình
Staff / catalog / order: nguồn thẩm quyền và ranh giới tích hợp riêng
```

### Bài học về quyền sở hữu dữ liệu

Campaign sở hữu cấu hình chiến dịch, trạng thái duyệt, phân công và audit của nó. Danh tính Staff, catalog và đơn hàng có nguồn thẩm quyền riêng. Một adapter hoặc dữ liệu mock không tự trở thành nguồn thật. Việc đọc được stock trước transaction cũng chưa tương đương giữ chỗ tồn kho.

Tôi học cách xác định rõ một mô-đun được phép quyết định điều gì, dữ liệu nào cần lấy từ bên ngoài và khi nào phải dừng xử lý vì thiếu nguồn đáng tin cậy.

## Quy tắc nghiệp vụ trở thành điều kiện thực thi.

### Campaign và mã ưu đãi có vòng đời riêng

Luồng Campaign đi qua nháp, chờ Legal, chờ Finance và được duyệt. Quyết định approve, reject và request_changes có ý nghĩa khác nhau. Yêu cầu chỉnh sửa đưa hồ sơ về nháp và thay đổi version; người duyệt cần ra quyết định trên đúng phiên bản đã xem. Kiểm tra người tạo không tự duyệt là một phần của quy tắc phân tách trách nhiệm.

Mã ưu đãi có các thao tác gửi duyệt, kích hoạt, tạm dừng và lưu trữ. Một mã đã duyệt chưa tự động có thể kích hoạt: còn cần xét thời gian, quota, Campaign liên kết và phạm vi người thao tác. Tôi học cách tách máy trạng thái khỏi việc UI đang hiển thị một nút.

### Quyền đọc và quyền thao tác không đồng nhất

Role là lớp kiểm tra đầu tiên; assignment và đối tượng cụ thể quyết định phạm vi thao tác. Ví dụ, Manager có thể có quyền xem thông tin ngoài phân công, nhưng các thao tác sửa, dừng hoặc xử lý liên quan vẫn cần kiểm tra assignment theo policy. Quyền đọc báo cáo cũng không tự cấp quyền export.

Bài học thực tế là xây ma trận actor × action × resource × state, sau đó kiểm cùng một quy tắc ở API, service và danh sách allowed_actions gửi cho giao diện.

### Shop tham gia Campaign: ngày, SKU và dữ liệu lỗi

Luồng đăng ký Shop cần xét Campaign đã được duyệt, phạm vi Shop và hạn kết thúc theo ngày Việt Nam; việc đăng ký có thể diễn ra trước ngày Campaign bắt đầu. SKU phải thuộc catalog của Shop, nằm trong phạm vi cho phép và có tồn kho.

Các SKU lỗi được phân loại đầy đủ trước khi chọn response theo thứ tự ưu tiên của contract. Nếu có lỗi, yêu cầu phải bị từ chối mà không ghi đăng ký một phần. Điều này giúp người sử dụng xử lý được danh sách vấn đề trong một lần, đồng thời bảo vệ tính toàn vẹn dữ liệu.

Quy tắc đã có trong service không tự xác nhận Shop đã kết nối catalog thật. Bằng chứng local và điều kiện adapter của môi trường tích hợp vẫn cần được xem riêng.

### Nhân bản là tái sử dụng cấu hình

Bản sao mã ưu đãi có định danh mới, trở về nháp, reset số lượt đã dùng và thông tin phản hồi duyệt. Không được vô tình mang theo trạng thái đang hoạt động hoặc lịch sử duyệt của nguồn. Các lỗi UTF-8 và chiều dài tên là ví dụ cho thấy dữ liệu tự sinh cũng phải tuân thủ hợp đồng nghiệp vụ.

## Các cơ chế tôi đã tiếp cận và kiểm chứng.

### Validation trước khi ép kiểu

Một giá trị trông giống số vẫn có thể là boolean, số thực, chuỗi sai dạng hoặc vượt miền cột dữ liệu. Tôi học cách xét kiểu, định dạng và giới hạn trước khi cast, đồng thời phân biệt thiếu trường, null và chuỗi rỗng khi contract quy định khác nhau.

Validation cần thống nhất với storage và serializer. Một tên hợp lệ lúc tạo phải còn hợp lệ khi cập nhật; một public ID cần giữ đúng ý nghĩa định danh thay vì bị ép thành khóa số nội bộ.

### Ngày nghiệp vụ khác với thời điểm sự kiện

Ngày bắt đầu/kết thúc Campaign được xử lý như ngày lịch Việt Nam theo contract của candidate. Dữ liệu date-only và DATETIME đọc từ database phải được chuẩn hóa cùng cách trước khi so sánh. Timestamp của audit/sự kiện lại có mục đích truy vết thời điểm, nên không được trộn hai khái niệm.

Các ca cần quan tâm gồm trước ngày bắt đầu, đúng ngày cuối, vừa qua ngày cuối và cùng một thời điểm nhưng đổi ngày khi nhìn ở UTC hoặc giờ Việt Nam.

### Transaction, row lock và optimistic concurrency

Ở đường ghi Promotion, bản ghi nghiệp vụ và audit nằm trong cùng transaction. Repository kiểm tra có transaction đang mở trước khi ghi. Nếu một bước bắt buộc thất bại, dữ liệu phải rollback để không tồn tại thao tác thành công nhưng thiếu audit.

Row lock giúp tuần tự hóa thao tác trên đối tượng; điều kiện version/state khi UPDATE giúp phát hiện dữ liệu đã đổi. Hai cơ chế giải quyết các khía cạnh khác nhau. Không thể suy ra mọi race đã được loại bỏ chỉ vì code có transaction hoặc lock.

### Idempotency có ràng buộc và xử lý xung đột

Trong luồng nhân bản, operation key đi cùng fingerprint của thao tác và actor/source. Request lặp phù hợp có thể nhận lại kết quả đã tạo; key bị tái dùng cho thao tác khác cần báo lỗi theo contract.

Unique constraint là lớp bảo vệ ở database. Khi hai request đồng thời va chạm, service nhận diện đúng lỗi trùng operation key, chờ transaction rollback rồi đọc kết quả của bên thắng để đối chiếu replay. Những lỗi database khác phải tiếp tục được xử lý như lỗi; không được bắt mọi lỗi và trả thành công.

Bài học là phân biệt kiểm thử gửi lặp tuần tự với kiểm thử race bằng nhiều tiến trình hoặc kết nối database. Chúng trả lời hai câu hỏi khác nhau.

### Tách tính toán khỏi nguồn thẩm quyền

Các helper tính ưu đãi có thể kiểm bằng dữ liệu xác định và test vector. Tuy nhiên, đầu vào về giá, SKU, số lượng và quyền tài trợ cần đến từ nguồn đã được xác nhận. Helper tính đúng không tự chứng minh hệ thống checkout thật đã tích hợp.

Với phép tính tiền, tôi chú ý số nguyên, giới hạn số học, tổng phân bổ và phần chênh do làm tròn. Ở helper phân bổ được đọc, một số ca nửa đơn vị hoặc hòa bill còn dừng an toàn khi thiếu quy ước authoritative; tôi không trình bày chúng như bài toán đã hoàn tất trên runtime checkout.

## Biết rõ điều kiện nào còn thiếu.

### Xác thực liên hệ thống và phiên người dùng

Cơ chế gọi nội bộ giữa các hệ thống và đăng nhập Staff trên trình duyệt có trách nhiệm khác nhau. Principal và phạm vi truy cập cần xuất phát từ lớp xác thực được hỗ trợ; actor trong body chỉ có thể được kiểm tra đối chiếu, không tự cấp quyền.

Cấu hình hoặc fixture local giúp kiểm tra hành vi ở một tầng, nhưng không thay cho nguồn Staff chính thức hoặc xác nhận danh tính trên môi trường tích hợp.

### Feature gate và fail-closed

Go Live, Checkout, Buyer và Reporting có các điều kiện và cổng sẵn sàng riêng trong candidate PHP. Thiếu dữ liệu hoặc nguồn thẩm quyền phải chặn xử lý phù hợp. Tồn tại controller, service hoặc mô tả API chưa đủ để kết luận một luồng đã mở và chạy end-to-end.

Đây là bài học kiến trúc quan trọng: trạng thái chưa sẵn sàng cần được biểu diễn rõ để tránh một mock response hoặc happy path làm người xem hiểu nhầm về năng lực tích hợp.

### Migration, health và môi trường kiểm tra

Tôi đã tiếp cận kiểm migration cả trên database trống lẫn dữ liệu có sẵn, kiểm guard từ chối rollback và xác nhận dữ liệu còn nguyên khi thao tác bị chặn. Môi trường MariaDB/Redis disposable giúp tách dữ liệu test khỏi tài nguyên ngoài phạm vi.

API còn trả được HTTP không tự xác nhận scheduler, worker hoặc dependency đang khỏe. Health và heartbeat cần được đọc theo thành phần thực sự được kiểm. Cấu hình mẫu cũng không phải bằng chứng cấu hình đang có hiệu lực trên staging.

## Những đánh đổi tôi có thể giải thích.

### Tại sao giữ cấu trúc mô-đun trong một ứng dụng?

Modular monolith giúp làm rõ trách nhiệm mà chưa phải trả thêm chi phí triển khai và giao tiếp phân tán. Với phạm vi demonstrator và migration đang được kiểm chứng, chưa có số liệu tải hoặc vận hành để kết luận cần tách microservices. Tôi học cách chọn giải pháp theo bằng chứng và quy mô bài toán.

### Tại sao không giữ khóa khi chờ catalog?

Service Shop đọc catalog trước khi mở transaction để tránh giữ khóa database trong thời gian chờ hệ thống ngoài. Đánh đổi là dữ liệu catalog có thể thay đổi sau lần đọc, nên tích hợp thật còn cần quy định về độ mới, kiểm lại và quyền giữ chỗ. Không thể giải quyết vấn đề đó chỉ bằng row lock của Campaign.

### Tại sao ưu tiên ca biên và phản chứng?

Một suite xanh chỉ chứng minh các ca đã chạy. Tôi dùng tình huống như sai scope, stale version, thiếu dữ liệu, retry và audit failure để thử bác bỏ giả định hệ thống đang xử lý đúng. Từ mỗi phát hiện, tôi tìm quy tắc cần bảo vệ và tầng kiểm thử thích hợp.

### Đóng góp và kiến thức tiếp cận có phạm vi khác nhau

Phần xử lý lỗi nhân bản và regression có tình huống trước–sau cụ thể. Những phần rộng hơn về kiến trúc, tài chính và tích hợp được trình bày như kiến thức tôi học qua rà soát source, phân tích nghiệp vụ và chuẩn bị bàn giao; không hàm ý tôi tự thiết kế hoặc triển khai toàn bộ hệ thống.

## Phạm vi bằng chứng

Các số liệu regression và full suite trong case study thuộc checkpoint local ngày 07/12/2026. Kết quả của demonstrator, source inspection, helper test, database integration và luồng HTTP thật cần được đọc riêng. Nội dung này không xác nhận SCCK đã nghiệm thu hoặc triển khai production.

[Case study trên website](https://hoanghaiphong15.github.io/campaign.html) · [Tổng quan portfolio](../README.md)

## Cơ chế backend đã đối chiếu

[Bảng áp dụng, bằng chứng local và giới hạn](campaign-mechanisms.md).
