# Nhớ Reading · GĐ 3–7

Bản chạy thử tại máy dùng cổng 48138. Mở /#/lo-trinh trong hồ sơ trình duyệt thử. Bản mới có 49 mục khi chưa nhập và 83 mục sau khi nhập gói cá nhân. 10 bài nền tảng có trong cả hai được tính một lần. Dùng Cài đặt → Nhập học liệu → chọn Nho-Reading-CaNhan-v1.json → kiểm tra số lượng → Nhập 44 bài Reading. Không cần nhập lại khi gói đã có. Dữ liệu trên GitHub Pages và máy thử nằm ở hai địa chỉ khác nhau. Không nhập bản sao lưu thật khi thử.

## Tự kiểm tra

| Giai đoạn | Thao tác | Kết quả cần thấy | Tệp chính |
|---|---|---|---|
| 3 | Học 5 thẻ đầu bài 1, thoát rồi mở lại. Chọn Luyện gõ thêm → Gõ nguyên câu. Thử Điền từ trong bộ 6 và tải lại. | Tách mức làm quen khỏi hoàn thành. Ô gõ sẵn sàng nhận chữ. Luyện thêm không thay đổi lịch ôn thẻ. | Anna, Session, Review, Course |
| 4 | Mở G1, đọc 3 ví dụ. Thử sai trong Học. Làm lại bằng Thi và nộp. | Học giải thích ngay. Thi có 400 giây cho 20 câu, chỉ hiện đáp án sau khi nộp. | Course, PaperView, curriculum |
| 5 | Mở P6-1, P7-1, P7-9, P7-13. Thử cả màn hình hẹp và rộng. | Có thể chuyển tới bằng chứng sau khi chấm. Thi ẩn phần tô sáng trước khi nộp. | ReadingResults, PaperView, course.css |
| 6 | Làm đề đầu vào và T1. Chọn câu đầu, chuyển tới câu cuối, tải lại rồi nộp. Xem Tiến độ và Sổ lỗi. Báo một câu để xem lại. | Đề đầu vào 40 câu trong 30 phút. T1–T4 mỗi đề 100 câu trong 75 phút. Sổ lỗi cho phép gắn nguyên nhân, ôn ngay và ôn theo lịch. | testsEngine, Toeic, Progress, ReadingResults |
| 7 | Mở lần lượt G10, P6-8, P7-16, T4. | Đủ 10 bài ngữ pháp, 8 bài Part 6, 16 bài Part 7, 4 đề và một bài đầu vào dùng lại. | src/lessons, curriculum, tests/complete.test.ts |

## Khi gặp trục trặc

- Thiếu bộ từ riêng thường do mở ở địa chỉ hoặc hồ sơ khác. Kiểm tra Cài đặt trước khi nhập. Không xóa dữ liệu trang. Cửa sổ ẩn danh không phù hợp để học lâu dài.
- Đề đang thi vẫn tính giờ khi rời trang. Điểm Reading nội suy chỉ để theo dõi. Làm lại cùng đề đầu vào có thể tăng điểm nhờ nhớ câu.
- Sau khi sửa đúng ngay, câu có thể rời danh sách sai nhưng vẫn có lịch ngày 1, 3, 7 và 14 tính từ lần sai gần nhất. Sai lại bắt đầu lịch mới.
- Cần mở trang trực tuyến lần đầu để lưu ứng dụng ngoại tuyến. Máy thử cần tiến trình xem trước đang chạy khi mở lần đầu.
- Bài 48 đang làm từ bản cũ giữ nguyên bộ câu của lượt đó. Lượt Reading mới chỉ có 19 câu. Không cần khôi phục hay đặt lại lịch sử.

## Phạm vi kiểm tra

Dùng npm test, npm run build và npm run check:reading -- <đường-dẫn-gói-riêng>. Với bản xem trước ở cổng 48138, chạy node tests/complete-browser.cjs và node tests/reading-browser.cjs <gói-riêng> <thư-mục-dist-bản-cũ> trong môi trường đã có Chrome và Playwright. Các thử nghiệm dùng hồ sơ tạm.

800 câu mới trong 56 tệp. Đối chiếu bằng quy tắc theo mẫu câu, phép tính và chi tiết đoạn đọc trước khi so khóa. Việc này có thể bỏ sót lỗi chung giữa đề và bộ kiểm tra. Chưa có người duyệt độc lập, toàn bộ giữ reviewed=false. Khi duyệt nên ưu tiên nhóm G5 có where và G10 có recommend that, đặc biệt new-G5-002 và new-G10-007 đã chỉnh để giảm đa nghĩa. Một số đề dùng lại dạng câu và tình huống. Mức độ khó chưa hiệu chuẩn bằng điểm thi thực.

Commit đề xuất `Complete Reading course, timed mocks, evidence and spaced error reviews`.
