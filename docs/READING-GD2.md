# Nhớ · Giai đoạn 2

## Học thử

1. Mở Lộ trình. Khi chưa nhập, máy có 10 bài nền tảng.
2. Vào Cài đặt, chọn Sao lưu đầy đủ và kiểm tra tệp đã tải. Nếu đang dùng đồng hồ tập trung, kết thúc phiên trước khi xuất.
3. Chọn tệp Reading JSON, mở Nho-Reading-CaNhan-v1.json và đối chiếu số lượng trước khi bấm Nhập 44 bài Reading.
4. Mở lộ trình, vào bài 16, làm một câu rồi lưu, thoát và tải lại. Mở lại bằng Làm tiếp. Bài 48 mới có 19 câu, được chấm riêng.
5. Đợi ứng dụng lưu bản ngoại tuyến sau lần mở đầu. Tắt mạng rồi tải lại để kiểm tra. Giữ lại cả tệp cá nhân và bản sao lưu ở nơi riêng tư.
6. Để mở lại tám bộ tham khảo ngoài lộ trình, chọn Cài đặt → Học liệu bổ sung và chọn Nho-Thu-vien-bo-sung.json. File này có kèm thông tin ghi công.

Lộ trình giữ số bài cũ nên bỏ qua 27, 30, 34 và 41. Các mục dự kiến không tính vào tiến độ. Các phiên cũ có phần nghe được giữ trong dữ liệu và sao lưu, không mở trong giao diện Reading.

## Lưu và khôi phục

Gói Reading nằm trong bảng meta của IndexedDB hiện tại. Không nâng phiên bản cơ sở dữ liệu, không thay thế thẻ người dùng. Nhập gói dùng thao tác thêm mới, chặn mã trùng với kho cá nhân. Khi có lỗi, giữ lại tệp và dữ liệu máy. Không xóa dữ liệu trình duyệt để xử lý lỗi nhập.

Bản sao v2 gồm dữ liệu v1, dấu trang, câu trả lời lưu riêng, gói Reading và thư viện bổ sung đã nhập. Không gồm thông tin đăng nhập. Chỉ khôi phục v2 vào hồ sơ trống. Luồng khôi phục v1 cũ vẫn thay thế kho thẻ, cần đọc cảnh báo kỹ. Nếu muốn chuyển thiết bị bằng v2, khôi phục trước khi bắt đầu học hoặc kết nối đồng bộ trên máy mới.

Gói học liệu riêng không được phát hành kèm ứng dụng. Đồng bộ tiến độ cũ có thể chứa bản chụp câu hỏi trong lịch sử làm bài. Chỉ sử dụng kho riêng của chính mình. Dữ liệu của bản thử trên máy tách biệt với GitHub Pages.

## Kiểm tra dành cho phát triển

- `npm run check:reading -- <tệp-cá-nhân>` dùng chung bộ kiểm tra với giao diện. Bản v1 bảo vệ thứ tự bài, mã câu, vị trí và khóa đáp án. Giữ mã theo cặp loại và ID để tương thích lịch sử.
- `npm test` và `npm run build` chạy được khi không có học liệu cá nhân.
- Để kiểm tra nâng cấp với dữ liệu giả, chạy bản dựng cục bộ ở cổng 48138. Dùng Chrome và Playwright để chạy `node tests/reading-browser.cjs <tệp-cá-nhân> <thư-mục-dist-48-bài-cũ>`. Đặt gói thư viện bổ sung cùng thư mục với tệp cá nhân.
- Các câu cũ giữ lời giải, đánh dấu chưa duyệt và có thể chưa có trường bẫy. Kiểm tra cấu trúc không thay thế duyệt học thuật.
- Không đưa tệp nhập hoặc bản sao lưu vào Git. Lịch sử Git và các bản phát hành cũ không thay đổi.
