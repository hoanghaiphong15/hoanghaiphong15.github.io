# Hoàng Hải Phòng — Backend Developer Portfolio

Portfolio ứng tuyển theo hướng Backend Developer, với thế mạnh phân tích nghiệp vụ và kiểm chứng chất lượng.

**Liên hệ:** [zhuyhoangz15@gmail.com](mailto:zhuyhoangz15@gmail.com) · [GitHub](https://github.com/hoanghaiphong15)

**Website:** https://hoanghaiphong15.github.io/

## Dự án nổi bật

### Campaign SCCK

Kinh nghiệm qua Campaign Demonstrator, chuyển đổi backend PHP, kiểm thử hồi quy, tổng hợp phản hồi và chuẩn bị bàn giao. Case study tập trung vào cách làm rõ nghiệp vụ, bảo vệ dữ liệu và giữ kết luận đúng phạm vi kiểm chứng local.

- [Case study Campaign](docs/campaign-case-study.md)
- [Case study trên website](https://hoanghaiphong15.github.io/campaign.html)
- [Kinh nghiệm thực tiễn](docs/practical-lessons.md)
- [Kỹ thuật, nghiệp vụ và kiến trúc](docs/campaign-engineering.md)

### Các dự án cá nhân

- [MangaHub](https://github.com/hoanghaiphong15/mangahub): backend Go, thư viện manga và các kênh giao tiếp thời gian thực.
- [IELTS Personal Trainer](https://github.com/hoanghaiphong15/ielts-band65): ứng dụng học tập local-first, React/TypeScript và Node.js.
- [SmartInternAi](https://github.com/hoanghaiphong15/SmartInternAi): dự án thực tập với backend Spring Boot và định hướng tính năng AI theo README của dự án.
- [House Renting](https://github.com/hoanghaiphong15/houserenting): ứng dụng web thuê nhà, backend Java/Maven và frontend riêng.

## Chạy trên máy

Website tĩnh, không cần cài dependency hoặc API key:

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Mở http://127.0.0.1:4173. GitHub Pages phục vụ trực tiếp nhánh `main`, thư mục `/ (root)`.

## Cập nhật nội dung

- `index.html`: nội dung portfolio và liên kết dự án.
- `campaign.html`: case study dành cho nhà tuyển dụng, đóng góp, tình huống xử lý lỗi và kết quả theo checkpoint.
- `theme.css`: giao diện responsive, kiểu chữ và màu sắc.
- `script.js`: bộ lọc dự án có hỗ trợ trạng thái truy cập.
- `docs/`: case study và bài học có thể đọc trực tiếp trên GitHub.

Phần Campaign là bản tổng hợp kinh nghiệm dành cho portfolio. Các tài liệu, hội thoại, log, thông tin cấu hình và chi tiết kiểm toán nội bộ không được sao chép vào repository này. Phần dự án cá nhân dẫn về nguồn công khai; README có thể chứa cả tính năng định hướng nên không dùng làm cam kết mọi tính năng đã được triển khai.

Nội dung cập nhật ngày 07/12/2026.

## Cơ chế backend đã đối chiếu

[Bảng áp dụng, bằng chứng local và giới hạn](docs/campaign-mechanisms.md).
