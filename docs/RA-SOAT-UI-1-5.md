# Nhớ · Rà soát sau UI-5

## Hai lỗi đã sửa

- src/Decks.tsx đặt lại vị trí cuộn khi chuyển bộ. Trước khi sửa, khi mở bộ cuối danh sách dài ở màn hình 390 × 844, trang vẫn cách đầu bộ 3.750 px.
- src/PaperView.tsx đưa tiêu điểm vào số câu hiện tại khi mở lưới TOEIC. Sau khi chọn câu hoặc nhấn Esc trong lưới, tiêu điểm về nút mở lưới để tiếp tục dùng bàn phím.

## Kiểm tra

Đã chạy 49 kiểm thử Vitest, dựng bản PWA và thử các luồng chính bằng Chrome với dữ liệu mẫu tách biệt. Đã tái hiện hai lỗi và kiểm tra bản sửa ở 320, 390 và 1366 px. Chưa kiểm tra trên điện thoại thật hoặc xuất bản lên GitHub.

## Chạy và nghiệm thu

Trong thư mục có package.json, dùng Node.js 24 và PowerShell. Khi cài mới chạy `npm.cmd ci`, sau đó `npm.cmd run dev`. Dùng `npm.cmd test`, `npm.cmd run build` rồi `npm.cmd run preview` để kiểm tra bản dựng.

1. Mở bộ thẻ có nhiều thẻ từ cuối danh sách dài. Kiểm tra tên bộ và ô tìm kiếm hiện ở đầu trang.
2. Mở một bài TOEIC, dùng Tab đến nút lưới và nhấn Enter. Kiểm tra câu hiện tại nhận tiêu điểm. Nhấn Esc, rồi Enter để mở lại.
3. Dùng Tab chọn số câu khác rồi nhấn Enter. Kiểm tra nội dung và mở lại lưới để đối chiếu câu được chọn.
4. Kiểm tra Hôm nay, Ôn tập và Tiến độ ở cả hai giao diện sáng và tối. Thử tải lại sau khi mở bản preview và chuyển sang ngoại tuyến.

Để tự xuất bản, chọn GitHub Actions trong Settings → Pages và đẩy mã nguồn gồm .github lên main. Dữ liệu được lưu riêng theo địa chỉ trang, nên xuất bản sao JSON trước khi chuyển địa chỉ.
