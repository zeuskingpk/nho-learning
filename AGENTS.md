# Hướng dẫn sửa Nhớ

- Giao diện tiếng Việt, tối và dùng được trên điện thoại; giữ những tính năng không được yêu cầu thay đổi.
- Dữ liệu trong IndexedDB là dữ liệu người dùng. Khi đổi cấu trúc, migrate bảo toàn ID, nội dung, lịch ôn và lịch sử. Không xóa dữ liệu để xử lý lỗi.
- Không đưa file sao lưu, token, thông tin đăng nhập hoặc dữ liệu học riêng vào kho mã.
- Chạy `npm test` khi sửa thuật toán hoặc định dạng dữ liệu. Kiểm tra trình duyệt nếu công cụ có sẵn; báo rõ phần chưa kiểm tra được.
- Bài tập không được tự suy đoán đáp án đúng; không chấm những câu chưa có đáp án.
- Mã triển khai nằm trong `dist`. Không tạo Sites mới hay đổi địa chỉ web nếu chưa được yêu cầu.
