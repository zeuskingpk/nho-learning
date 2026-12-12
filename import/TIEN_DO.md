# Tiến độ nhập học liệu TOEIC 650+ vào Nhớ

**2026-12-12 · Đợt 1: kiểm kê nguồn. Chưa nhập, chưa triển khai.**

| Loại | Mục phát hiện | Đã đưa vào Nhớ |
|---|---:|---:|
| Tài liệu Google Docs | 1 | 0 |
| Bộ Quizlet | 30 | 0 |
| PDF | 35 | 0 |
| MP3 | 30 | 0 |
| Thư mục Drive (không tính là học liệu) | 4 | 0 |

- Quizlet: 26/30 bộ có số thẻ hiển thị (862 lượt thẻ, chưa khử trùng theo từ); 19/30 bộ thấy đủ hai mặt theo số công bố. Xác nhận số mặt hiển thị không phải là nhập hoặc đối chiếu nội dung từng thẻ.
- Drive: 27 PDF liên kết trực tiếp; 4 thư mục có 8 PDF và 30 MP3, không có thư mục con trong các kết quả đã liệt kê. Đã đọc được phần văn bản của 35 PDF; chưa xác minh toàn bộ hình ảnh, chú thích link PDF, số câu và bảng bằng hình.
- Tệp nguồn biết kích thước: 58.723.935 byte (trong đó MP3 là 28.240.241 byte). Chưa đo lại toàn bộ thư mục `dist`; số này không phải dung lượng web.
- Nhánh này thuộc repo công khai. Không ghi URL chưa được xác nhận phù hợp để công khai, mật khẩu, nội dung khóa học, hay dữ liệu học cá nhân. Danh sách từng mục với link nguồn được bàn giao riêng.
- **Chặn đăng lại:** quyền xem không xác nhận quyền sao chép/phát hành tài liệu. Video và sách được nhắc đến trong hướng dẫn nhưng chưa thấy link trực tiếp. Các phần chưa mở/đọc đủ được ghi trạng thái trong bản riêng.

## Tiêu chí triển khai khi có nguồn được phép sử dụng

1. Ưu tiên bổ sung vào nhóm từ vựng có sẵn; chỉ thêm nhóm mới nếu không có nhóm phù hợp. Đối chiếu mục trùng và giữ nguyên ID thẻ, lịch ôn, tiến độ, streak; không ghi đè hàng loạt.
2. Đối chiếu từng câu, lựa chọn, đáp án và lời giải. Đáp án AI nếu có phải tách khỏi đáp án gốc, ghi rõ cần kiểm tra và không dùng để chấm chính thức.
3. Ghép recording gốc, câu hỏi và transcript theo mã nguồn. Không dùng giọng máy dự phòng cho bài nhập; lỗi audio phải hiển thị rõ. Không đưa media hàng loạt vào bộ nhớ đệm cài đặt ban đầu.
4. Đối chiếu số mục nguồn, số đối chiếu được, số nhập, số chỉ tham khảo và số lỗi; chạy kiểm thử chống trùng và bảo toàn dữ liệu học; đo toàn bộ `dist` trước khi triển khai (tối đa 1 GB).
