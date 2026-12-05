# Nhớ — Ôn tập và bài tập

Ứng dụng học tập tiếng Việt, giao diện tối và responsive. Chạy trên trình duyệt; dữ liệu học lưu trong IndexedDB của từng trình duyệt, không có backend đồng bộ.

## Tính năng

- Bộ thẻ được nhóm theo môn học, có nhập thẻ hàng loạt.
- Lật thẻ, lịch ôn SM-2, mức thuần thục và tiến độ học.
- Thẻ ôn Toán không dùng trắc nghiệm ABCD tự sinh.
- Bài tập: nhập TXT, DOCX, PDF có lớp văn bản; tách đề và lựa chọn A/B/C/D, xem và sửa trước khi lưu.
- Thời gian làm bài tùy chỉnh 1–300 phút, lưu lựa chọn, tự nộp khi hết giờ; chỉ chấm câu có đáp án đúng đã cung cấp.
- Sao lưu và khôi phục JSON, công thức LaTeX bằng KaTeX.

PDF scan/ảnh chưa được hỗ trợ. Công thức Word/PDF, hình, bảng và đề nhiều cột cần kiểm tra lại sau khi nhập.

## Cấu trúc

- `dist/`: toàn bộ website tĩnh, gồm thư viện đóng gói và giấy phép đi kèm.
- `*.test.mjs` và `test.mjs`: kiểm tra thuật toán, nhập dữ liệu, lịch ôn và bài tập.
- `serve.mjs`: máy chủ xem thử tại máy phát triển.
- `build-standalone.mjs`: đóng gói thành một file HTML.

## Phát triển

Cần Node.js để chạy các lệnh dành cho lập trình viên; người học chỉ cần mở website.

```sh
npm test
npm start
node build-standalone.mjs Nho.html
```

Đã có workflow GitHub Pages: khi kho công khai và Pages được bật với nguồn GitHub Actions, mỗi commit vào `main` sẽ chạy kiểm tra rồi triển khai thư mục `dist`. Xem [DEPLOYMENT.md](DEPLOYMENT.md) để kích hoạt và kiểm tra lượt xuất bản đầu tiên. Cấu hình này không cập nhật địa chỉ Sites cũ.

## Dữ liệu người học

Không đưa bản sao lưu JSON cá nhân vào Git. Xuất dữ liệu tại Cài đặt & sao lưu trước khi đổi địa chỉ web hoặc trình duyệt. Sau khi chuyển, nhập JSON ở địa chỉ mới. Chỉ đổi tài khoản ChatGPT không đồng bộ dữ liệu học giữa các trình duyệt hay thiết bị.

## Làm việc bằng nhiều tài khoản

Mỗi tài khoản hoặc phiên trợ lý cần được kết nối với GitHub có quyền truy cập kho này. Luôn lấy bản mới nhất trước khi sửa, tạo nhánh riêng và hợp nhất thay đổi sau khi kiểm tra. Giữ một kho mã và một địa chỉ triển khai cố định.


## Đồng bộ tài khoản (chờ cấu hình)

Mã đồng bộ tùy chọn dùng Supabase đã có trong `dist/cloud-sync.js`. Khi `dist/sync-config.js` chưa được điền, web tiếp tục chỉ lưu cục bộ. Xem [SYNC-SETUP.md](SYNC-SETUP.md) để kích hoạt, kiểm tra phân quyền và chuyển dữ liệu lần đầu. Chưa coi đồng bộ là hoạt động cho tới khi kiểm tra trên dự án thật.

## Bộ thẻ tích hợp sẵn

`dist/public-catalog.js` chứa nội dung công khai của 60 thẻ, không chứa lịch ôn, tiến độ, tài khoản hoặc tệp bài tập riêng. Mở web lần đầu là có các bộ thẻ; không cần đăng nhập. Toán A1 được gộp thành Chương 1 (23 thẻ) và Chương 2 (30 thẻ).

`dist/catalog.js` thêm nội dung còn thiếu và gộp các ID bộ theo chủ đề cũ, giữ nguyên ID thẻ, nội dung người dùng đã sửa và tiến độ. Metadata `publicCatalog` ghi nhận các thẻ đã nhận, nên thẻ bị xóa không tự xuất hiện lại sau khi tải trang. Khi khôi phục bản sao cũ chưa có metadata, nội dung có sẵn được bổ sung một lần.

Để phát hành thẻ mới tới mọi thiết bị: bổ sung nội dung đã được phép công khai vào catalog, dùng ID ổn định mới và tăng version; commit lên main. Đây là cập nhật nội dung qua GitHub, không phải đồng bộ các chỉnh sửa cá nhân. Thẻ thêm trên trình duyệt chỉ chuyển thiết bị bằng đồng bộ tài khoản hoặc JSON. Đăng nhập vẫn là tùy chọn cho dữ liệu riêng.

## Tự đồng bộ giữa thiết bị

Đăng nhập được ghi nhớ; có thể đặt mật khẩu từ tài khoản đã đăng nhập rồi dùng email/mật khẩu trên thiết bị khác. Người dùng tự đặt mật khẩu trong web, không lưu mật khẩu trong mã. Dùng cố định Chrome/Safari thay vì trình duyệt trong Messenger.

Gửi sau khi lưu (debounce 1,2 giây), kể cả đang học; kiểm tra dữ liệu mới mỗi 10 giây khi tab đang hiện. Thiết bị chỉ có bộ thẻ mặc định tự tải bản tài khoản. Hai phía sửa các bản ghi độc lập được ghép theo ID và giữ lịch sử; cùng sửa một bản ghi khác nhau hoặc xóa bộ đang được thêm thẻ vẫn cần chọn để tránh mất dữ liệu. Nhận thay đổi hoãn đến khi rời màn hình học/soạn; gửi tiến độ không bị chặn. Cần mạng để trao đổi, dữ liệu ngoại tuyến vẫn lưu cục bộ.

## Trả lời bằng vuốt

Thẻ lật: vuốt phải là đã nhớ, vuốt trái là chưa nhớ (hoặc phím mũi tên khi đang học). Lưu thành công mới chuyển câu; lưu thất bại giữ kết quả để thử lại. Có vùng vuốt riêng bên dưới cho thẻ chứa công thức cần cuộn ngang. Không còn bốn mức Lại/Khó/Được/Dễ trong giao diện.

Các câu trả lời mới dùng lịch thích ứng theo mức thuần thục: đúng qua nhiều lượt giãn 1–30 ngày, sai hẹn 10 phút và giảm điểm. Kết quả vuốt có format flash và auto:false để phân biệt xác nhận của người học với kiểm tra đáp án tự động. Lịch cũ không thay đổi trước khi thẻ được trả lời lại; sao lưu/đồng bộ chấp nhận lịch sử flash mới.
