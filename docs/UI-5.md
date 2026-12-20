# Nhớ · UI-5

## Phạm vi

- src/Progress.tsx đặt số ngày học và số bài nộp trong kỳ cạnh nhau, tách số từ thuần thục tính đến cuối kỳ. Biểu đồ học kỳ ghi tháng theo cột tuần. Phần TOEIC giữ Part 5 và các Part có kết quả ở ngoài, gom các Part còn lại vào hàng mở rộng.
- src/progress.css điều chỉnh biểu đồ, khoảng cách, chú thích, lịch sử và mục yêu thích theo chiều rộng màn hình.

Giữ nguyên cách tính, dữ liệu và các liên kết luyện tập. Hiện chỉ Part 5 hỗ trợ luyện tập. Mục yêu thích vẫn hiển thị cho mọi kỳ.

## Chạy trên máy

Trong thư mục có package.json, dùng PowerShell với Node.js 24. Chạy `npm.cmd ci` khi cài lần đầu, sau đó chạy `npm.cmd run dev` và mở đường dẫn Vite hiển thị. Dừng bằng Ctrl+C. Kiểm tra bản dựng bằng `npm.cmd test`, `npm.cmd run build` rồi `npm.cmd run preview`.

## Tự kiểm tra

1. Mở Tiến độ, lần lượt chọn Tuần, Tháng, Học kỳ. Chuyển kỳ trước rồi về kỳ hiện tại.
2. Mở Chi tiết từng ngày để đọc giá trị chính xác, nhất là trên màn hình nhỏ.
3. Mở dòng Part chưa có dữ liệu. Chọn Luyện tập ở Part 5.
4. Mở một bài đã nộp từ lịch sử rồi quay lại. Kiểm tra danh sách yêu thích ở nhiều kỳ.
5. Kiểm tra sáng, tối và chiều ngang. Đã kiểm tra bằng trình duyệt mô phỏng, chưa đối chiếu với điện thoại thật.

## Xuất bản

Khi sẵn sàng, chọn GitHub Actions trong Settings → Pages, đẩy mã nguồn gồm .github lên nhánh main và kiểm tra quy trình Pages trong Actions. Sao lưu JSON trước khi chuyển địa chỉ vì localhost và Pages có vùng lưu riêng.
