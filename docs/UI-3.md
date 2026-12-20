# Nhớ · UI-3

Điều chỉnh buổi học trong Ôn tập. Giữ nguyên thuật toán, số lượt, phím tắt, vuốt tự đánh giá và cấu trúc dữ liệu.

## Tệp thay đổi

- src/Session.tsx đưa các bước học lên đầu, tách Bỏ qua khỏi nút sao, đánh dấu đáp án bằng biểu tượng, gộp dòng từ vựng lặp, đưa phản hồi vào tầm nhìn và trình bày lại kết quả cuối buổi.
- src/Review.tsx đánh dấu bước đang học cho trình đọc màn hình.
- src/review.css bố trí đáp án một cột ở màn hình đến 640 px và hai cột khi rộng hơn. Nút chính và các nút tự đánh giá tận dụng bề ngang điện thoại.

## Chạy cục bộ

Dùng Node.js 24 và PowerShell trong thư mục có package.json. Chạy `npm.cmd ci` khi cài lần đầu, rồi `npm.cmd run dev`. Mở địa chỉ Vite in ra. Dừng bằng Ctrl+C. Để kiểm tra bản dựng, chạy lần lượt `npm.cmd test`, `npm.cmd run build`, `npm.cmd run preview`.

## Tự kiểm tra

1. Trong hồ sơ thử nghiệm, nhập lần lượt vocab.json, grammar.json và cards.json từ samples.
2. Vào Ôn tập → Từ vựng → Học mới. Kiểm tra bốn bước, phím A–D hoặc 1–4, gõ và Enter. Thử trả lời sai.
3. Mở bộ thẻ, xem đáp án và thử Chưa nhớ hoặc Đã nhớ. Thử cả vuốt và phím mũi tên.
4. Kiểm tra lời giải dài, Bỏ qua, kết quả và Về Ôn tập ở giao diện sáng và tối.

Màn hình được mô phỏng bằng trình duyệt. Bàn phím ảo, giọng đọc và cử chỉ trên máy thật có thể khác. Lời giải dài hơn màn hình cần cuộn tiếp.

## Xuất bản khi sẵn sàng

Trong Settings → Pages chọn GitHub Actions. Đẩy mã nguồn gồm .github lên main rồi kiểm tra tiến trình trong Actions. Sao lưu JSON trước khi chuyển địa chỉ vì dữ liệu localhost và Pages được lưu riêng.
