# Nhớ · UI-1

Điều chỉnh bố cục trên điện thoại và máy tính. Giữ nguyên dữ liệu, cách tính điểm và lịch ôn.

## Các tệp đã sửa

- src/Toeic.tsx và src/toeic.css — bố trí bộ lọc, vùng cuộn, thanh điều khiển và đáp án trên màn hình hẹp.
- src/PaperView.tsx — đưa phản hồi vào tầm nhìn, thu gọn bảng số câu vào nút lưới, trở về đầu nội dung khi chuyển câu.
- src/review.css và src/home.css — xử lý tiêu đề và đồng hồ tập trung khi vào và thoát màn hình học.
- src/Transfer.tsx và src/library.css — cuộn nội dung xem trước trong hộp nhập học liệu để giữ nút xác nhận trong tầm nhìn.

## Chạy bằng PowerShell với Node.js 24

Trong thư mục có package.json, chạy `npm.cmd ci` khi cài lần đầu rồi `npm.cmd run dev`. Mở địa chỉ Vite in ra. Dùng `npm.cmd test`, `npm.cmd run build` và `npm.cmd run preview` để kiểm tra bản dựng.

## Tự kiểm tra

1. Bật đồng hồ tập trung, vào Luyện TOEIC. Thử vuốt ngang bộ lọc trên điện thoại.
2. Dùng hồ sơ trình duyệt thử nghiệm để nhập samples/toeic.json. Cuộn vùng xem trước và kiểm tra nút xác nhận.
3. Vào bài luyện, chọn sai. Kiểm tra lời giải và các lý do sai nằm trên thanh điều khiển. Với màn hình thấp, cuộn lên để xem lại câu hỏi.
4. Mở nút lưới bên trái, chọn câu khác. Thử quay lại câu trước và thử đóng bảng bằng Esc trên máy tính.
5. Lưu và thoát, kiểm tra đồng hồ tập trung. Lặp lại với giao diện tối và màn hình ngang.

## Xuất bản khi sẵn sàng

Đưa mã nguồn gồm cả .github lên nhánh main của kho GitHub. Chọn GitHub Actions trong Settings → Pages và chạy quy trình triển khai có sẵn. Sao lưu JSON trước khi chuyển từ localhost sang Pages vì mỗi địa chỉ có vùng lưu riêng.

Kiểm tra màn hình dùng mô phỏng trình duyệt. Cần đối chiếu trên thiết bị thật, đặc biệt khi thanh địa chỉ di động co giãn.
