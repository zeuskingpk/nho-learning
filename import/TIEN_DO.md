# Tiến độ nhập học liệu TOEIC 650+ vào Nhớ

**2026-12-12 · Đợt 2: nhánh triển khai, chưa gộp vào main hoặc triển khai lên Pages.**

| Loại | Mục phát hiện | Đã đưa vào Nhớ |
|---|---:|---:|
| Tài liệu Google Docs | 1 | Phần chữ học liệu vào Thư viện; đã lược thông tin truy cập; ảnh chưa nhập |
| Bộ Quizlet | 30 | 0 |
| PDF | 35 | 27 PDF Test Vocab và 1.265 câu đã cấu trúc; 8 PDF nghe để riêng |
| MP3 | 30 | 0 công khai; mở từ bộ riêng trên thiết bị |
| Thư mục Drive (không tính là học liệu) | 4 | 0 |

- Quizlet: 26/30 bộ có số thẻ hiển thị (862 lượt thẻ, chưa khử trùng theo từ); 19/30 bộ thấy đủ hai mặt theo số công bố. Xác nhận số mặt hiển thị không phải là nhập hoặc đối chiếu nội dung từng thẻ.
- Drive: 27 PDF liên kết trực tiếp; 4 thư mục có 8 PDF và 30 MP3, không có thư mục con trong các kết quả đã liệt kê. Đã đọc được phần văn bản của 35 PDF; chưa xác minh toàn bộ hình ảnh, chú thích link PDF, số câu và bảng bằng hình.
- Tệp nguồn biết kích thước: 58.723.935 byte (trong đó MP3 là 28.240.241 byte). Chưa đo lại toàn bộ thư mục `dist`; số này không phải dung lượng web.
- Nhánh này thuộc repo công khai. Không ghi URL chưa được xác nhận phù hợp để công khai, mật khẩu, nội dung khóa học, hay dữ liệu học cá nhân. Danh sách từng mục với link nguồn được bàn giao riêng.
- Khải xác nhận giáo viên cho phép đăng phần học liệu của khóa. Các bản thu có ghi nhà xuất bản khác hoặc không xác minh nguồn vẫn được giữ ngoài kho công khai. Video và sách được nhắc đến nhưng chưa thấy link trực tiếp.

## Tiêu chí triển khai khi có nguồn được phép sử dụng

1. Ưu tiên bổ sung vào nhóm từ vựng có sẵn; chỉ thêm nhóm mới nếu không có nhóm phù hợp. Đối chiếu mục trùng và giữ nguyên ID thẻ, lịch ôn, tiến độ, streak; không ghi đè hàng loạt.
2. Đối chiếu từng câu, lựa chọn, đáp án và lời giải. Đáp án AI nếu có phải tách khỏi đáp án gốc, ghi rõ cần kiểm tra và không dùng để chấm chính thức.
3. Ghép recording gốc, câu hỏi và transcript theo mã nguồn. Không dùng giọng máy dự phòng cho bài nhập; lỗi audio phải hiển thị rõ. Không đưa media hàng loạt vào bộ nhớ đệm cài đặt ban đầu.
4. Đối chiếu số mục nguồn, số đối chiếu được, số nhập, số chỉ tham khảo và số lỗi; chạy kiểm thử chống trùng và bảo toàn dữ liệu học; đo toàn bộ `dist` trước khi triển khai (tối đa 1 GB).


## Đối chiếu đợt 2

- 804 dòng từ/cụm từ của 27 PDF: 739 mục mới, 35 mục có sẵn được dùng lại; các dòng trùng vẫn lưu truy vết nguồn. Thêm vào nhóm có sẵn, không ép từ không có cấp vào CEFR và không thay đổi các thẻ đã tồn tại.
- 1.265 câu đọc được: 462 ghép nghĩa, 334 trắc nghiệm, 469 điền. 1.264 ghép được khóa nguồn; Test 6 thiếu đề câu 19 dù có khóa, Test 16 câu 40 có mẫu đáp án không khớp nên để không chấm. Test 9 có hai tiêu đề số lượng không khớp với số câu thực tế. Không tạo đáp án thay nguồn.
- Chưa đưa các bộ Quizlet riêng vào, và không coi trùng tổng là trùng từng thẻ. Từ vựng của đợt này lấy từ 27 PDF đã đối chiếu, không phải tuyên bố đã nhập mọi bộ Quizlet.
- Nội dung nghe đã ghép 30 bản thu với 74 mục trả lời và 8 PDF; 27 MP3 ghi Nhân Trí Việt/YBM, 3 chưa rõ chủ sở hữu, nên toàn bộ dữ liệu và bản thu nghe giữ ngoài repo. Có cơ chế nạp thư mục riêng để phát bản thu gốc, không có fallback giọng máy. Các File 1.2–1.4 chỉ có cụm đáp án ở nguồn; không bịa transcript.
