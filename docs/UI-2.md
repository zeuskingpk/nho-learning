# Nhớ · UI-2

## Thay đổi

- src/Home.tsx và src/home.css đưa Học tiếp hoặc Nhập học liệu lên trước lịch tuần, thu gọn mục tiêu và bỏ nút Ôn ngay bị vô hiệu khi không có lỗi. Khi chưa đặt điểm, bấm Đặt ngày thi và điểm số để vào cài đặt TOEIC.
- src/Review.tsx và src/review.css đặt nút học trước các tùy chỉnh, giữ bộ lọc bộ thẻ khi có bộ để chọn. Phạm vi và hướng dẫn L0–L3 nằm bên phải trên màn hình rộng, bên dưới trên màn hình hẹp.
- Giữ nguyên dữ liệu, lịch ôn và cách chọn bài.

## Chạy cục bộ

Dùng Node.js 24. Trong thư mục chứa package.json, chạy lần lượt bằng PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở địa chỉ Vite hiển thị. Dừng bằng Ctrl+C. Để kiểm tra bản dựng, chạy lần lượt `npm.cmd test`, `npm.cmd run build`, `npm.cmd run preview`.

## Tự kiểm tra

- Khi chưa có dữ liệu, thử Nhập học liệu trong hồ sơ trình duyệt thử nghiệm với samples/vocab.json.
- Chọn ngày khác và Về hôm nay. Thử chỉnh mục tiêu, đặt điểm TOEIC, rồi nhấn Học tiếp.
- Mở Ôn tập, kiểm tra nút học, chọn số mục, đổi chế độ và mở Hạn mức mới / ngày. Với dữ liệu bộ thẻ, kiểm tra lọc theo bộ trong Tất cả.
- Kiểm tra lại ở giao diện sáng và tối. Màn hình điện thoại được kiểm thử bằng mô phỏng trình duyệt. Với nhiều môn hoặc tên dài, danh sách có thể xuống thêm dòng và cần cuộn.

## GitHub Pages

Khi muốn xuất bản, chọn GitHub Actions trong Settings → Pages, đẩy mã nguồn gồm .github lên nhánh main và kiểm tra quy trình Pages trong Actions. Sao lưu JSON trước khi chuyển địa chỉ vì dữ liệu trên localhost và Pages được lưu riêng.
