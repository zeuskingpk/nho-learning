# Nhớ · UI-4

## Tệp đã sửa

- src/Decks.tsx tách nhóm thao tác quản lý bộ khỏi thao tác tạo thẻ. Loại thẻ và nút thao tác ở trên, chương, ngôn ngữ và nhãn ở cuối. Biểu mẫu cuộn riêng để giữ nút Lưu trong tầm nhìn.
- src/Transfer.tsx rút gọn hướng dẫn chọn tệp. Sau khi chọn, hiển thị số mục mới, trùng, thay đổi và lỗi theo bốn cột. Nút nhập bị vô hiệu cho biết vì sao chưa có mục được chọn khi số lượng bằng 0.
- src/library.css bố trí danh sách thẻ theo chiều rộng khả dụng, điều chỉnh biểu mẫu, bộ lọc và phần xem trước. Giữ nguyên dữ liệu, điều kiện xác thực và cách xử lý ID trùng.

## Chạy bằng PowerShell và Node.js 24

Tại thư mục chứa package.json, chạy `npm.cmd ci` khi cài lần đầu rồi `npm.cmd run dev`. Mở địa chỉ Vite in ra. Dừng bằng Ctrl+C. Để kiểm tra bản dựng, chạy lần lượt `npm.cmd test`, `npm.cmd run build` và `npm.cmd run preview`.

## Tự kiểm tra

1. Trong hồ sơ trình duyệt thử nghiệm, vào Bộ thẻ và nhập samples/cards.json. Mở từng mục xem trước, kiểm tra bộ đích và nút xác nhận.
2. Vào bộ vừa nhập, thử tìm kiếm, lọc nhãn, thêm thẻ công thức, sửa thẻ và xuất CSV Anki.
3. Chọn lại tệp gốc trong cùng bộ để kiểm tra báo trùng. Với bản thay đổi, kiểm tra số lượng trước và sau khi đánh dấu cập nhật ID đã có.
4. Kiểm tra chế độ sáng, tối và màn hình ngang. Đối chiếu với bàn phím ảo trên thiết bị thật vì mô phỏng trình duyệt chưa xác minh hành vi đó.

## Xuất bản khi sẵn sàng

Chọn GitHub Actions trong Settings → Pages. Đẩy mã nguồn gồm .github lên nhánh main và kiểm tra quy trình Pages trong Actions. Sao lưu JSON trước khi chuyển địa chỉ vì dữ liệu localhost và Pages được lưu riêng.
