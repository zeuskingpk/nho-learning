# Nhớ · Rà soát M0–M5

Bản sửa giữ nguyên phạm vi M5. Kho IndexedDB của người dùng không được dùng để chạy thử. Bản ZIP chỉ chứa mã nguồn, mẫu và tài liệu.

## Các lỗi đã sửa

| Mốc | Thay đổi |
| --- | --- |
| M0 | Cho cuộn thanh bên khi cửa sổ thấp. Bù khoảng trống khi trình duyệt cuộn đến mục nhận focus phía sau thanh tab. |
| M1 | Từ chối tên cột trùng. Khi CSV có tiêu đề front và back hợp lệ nhưng có dòng thiếu cột, vẫn cho xem và nhập các dòng đúng. Giữ thụt đầu dòng mã khi nhập và sửa thẻ. Giữ ví dụ và điều kiện đã có khi biểu mẫu không hiển thị các ô này. |
| M1 | Kiểm tra ID mục tiêu có thời gian chồng lấn, nhật ký TOEIC thiếu đề gốc, chỉ số câu sai và đề có ID câu trùng trước khi khôi phục. Lưu mốc bắt đầu theo dõi để khôi phục không làm mất các ngày đầu tiên chưa có hoạt động. |
| M2 | Trả con trỏ về ô nhập sau khi nghe lại. Không giữ trạng thái từ đã bấm sau khi sửa trực tiếp câu sắp xếp. |
| M3 | Không cộng hoạt động trước ngày tạo mục tiêu tuần. Khi chỉnh chỉ tiêu của cùng nguồn và môn trong tuần, vẫn giữ phần đã làm. |
| M4 | Câu bỏ trống do hết giờ nhận lý do Hết giờ dù lần trước có lý do khác. Trên cửa sổ thấp, thanh nộp bài nằm sau nội dung để không che đáp án. |
| M5 | Không đưa ngày trước bài TOEIC đầu tiên vào mẫu số tỷ lệ hoàn thành. Đồng bộ cách tính với Hôm nay. |

## Kiểm thử

- 49 kiểm thử Vitest trong 6 tệp. 9 trường hợp trong tests/audit.test.ts gồm 8 trường hợp thất bại trước khi sửa và 1 trường hợp bảo vệ hành vi đúng.
- Build TypeScript, Vite, service worker và kiểm tra tại đường dẫn con /nho/.
- Chrome với kho riêng. Kiểm tra điều hướng ở 320, 390, 768, 1024 và 1366 px, cửa sổ thấp 960 × 315 và câu hỏi trên màn hình 320 × 640.
- Nhập bốn mẫu, sửa và xóa thẻ, công thức, sao lưu, khôi phục, học 5 từ qua 20 bước, đánh giá bằng vuốt mô phỏng, phím tắt, lưu lựa chọn giao diện.
- Hẹn giờ, tạm dừng, tải lại, qua nửa đêm, mục tiêu nhập tay, làm bài luyện và thi, tự nộp, sổ lỗi, thống kê, yêu thích và tải lại ngoại tuyến.
- Kiểm tra bằng thời gian mô phỏng và giọng đọc mô phỏng trong bài tự động. Chưa xác minh âm thanh thật, điện thoại thật hoặc triển khai GitHub Pages. Không có thao tác xuất bản.

## Chạy và tự kiểm tra

Nếu trang đang chạy, tải lại. Với ZIP mới, giải nén và mở PowerShell tại thư mục chứa package.json. Dùng Node.js 24.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

Mở địa chỉ Local bằng đúng hồ sơ trình duyệt và cổng đã dùng. Nếu chuyển địa chỉ, sao lưu JSON trước. Bản sửa đọc được bản sao M5 cũ hợp lệ. Bản sao mới lưu thêm ngày bắt đầu theo dõi, nên dùng bản đã sửa khi khôi phục. Triển khai như docs/M5.md.

- [ ] Thử nhập CSV có dòng thiếu mặt sau, kiểm tra dòng lỗi không làm mất dòng hợp lệ.
- [ ] Chọn Nghe lại trong Chính tả rồi gõ luôn.
- [ ] Đối chiếu tiến độ tuần ở Hôm nay và Tiến độ.
- [ ] Kiểm tra đáp án D và nút Nộp bài trên màn hình nhỏ.

## Tệp thay đổi

Sửa src/style.css, src/import.ts, src/Decks.tsx, src/schema.ts, src/db.ts, src/Session.tsx, src/daily.ts, src/Home.tsx, src/testsEngine.ts, src/toeic.css và src/stats.ts. Thêm tests/audit.test.ts và docs/RA-SOAT-M0-M5.md.
