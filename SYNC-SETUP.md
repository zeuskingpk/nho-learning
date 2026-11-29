# Kích hoạt tài khoản và đồng bộ cho Nhớ

Web giữ nguyên địa chỉ GitHub Pages. Chưa điền cấu hình thì ứng dụng chỉ lưu cục bộ như trước; không giả lập đăng nhập hay báo đã đồng bộ.

## Thiết lập một lần

1. Đăng nhập https://supabase.com/dashboard và tạo dự án trong tài khoản của chủ web. Không gửi mật khẩu cơ sở dữ liệu vào chat hoặc GitHub.
2. Mở SQL Editor, chạy toàn bộ `supabase/setup.sql`. Script bật RLS; người dùng chỉ đọc dữ liệu của chính mình. Mọi ghi dữ liệu đi qua RPC kiểm tra `auth.uid()` và phiên bản, không cho ghi trực tiếp vào bảng.
3. Giữ mẫu email mặc định để đăng nhập bằng liên kết. SDK xử lý phiên từ URL và xóa token khỏi URL sau khi đọc. Nếu có SMTP riêng, có thể tùy chỉnh mẫu dùng `{{ .Token }}`; app cũng hỗ trợ nhập mã. Gói miễn phí hiện yêu cầu SMTP riêng để sửa mẫu email.
4. Giữ xác minh email bật. Đặt Site URL là `https://zeuskingpk.github.io/nho-learning/`. Với ứng dụng cá nhân, email đăng nhập cần là email thành viên tổ chức Supabase nếu dùng SMTP mặc định. Muốn gửi email cho địa chỉ khác hoặc dùng ổn định lâu dài, cấu hình SMTP riêng; không tắt xác minh để tránh lỗi gửi thư.
5. Project Settings → API: lấy Project URL và **publishable key** (`sb_publishable_…`). Điền hai giá trị công khai này vào `dist/sync-config.js`. Không dùng `service_role`, `sb_secret_…` hay mật khẩu trong mã web.
6. Kiểm tra truy cập bằng hai người dùng thật theo mục dưới rồi commit mã lên `main`. GitHub Pages triển khai tự động như cũ. Mã SDK đã được đóng gói trong `dist/vendor/supabase.js`, không cần người học cài Node.

## Dùng lần đầu

- Mở Cài đặt & sao lưu → Tài khoản & đồng bộ, nhập email, mở liên kết đăng nhập trong email bằng cùng trình duyệt. Nếu mẫu email gửi mã, có thể nhập mã ngay trong app.
- Trên thiết bị có dữ liệu đầy đủ nhất, chọn **Dùng bản trên thiết bị này**. Kiểm tra số bộ/thẻ/lượt học trước khi xác nhận.
- Trên các thiết bị khác, đăng nhập cùng email rồi chọn **Dùng bản trên tài khoản**. Không tải 7 thẻ mẫu lên thay cho bản đầy đủ.
- Từ đó, thay đổi được gửi sau khi lưu; các thiết bị khác kiểm tra mỗi 30 giây, khi mở lại tab và khi có mạng trở lại. Không nhận bản mới giữa lúc làm bài, học thẻ hoặc đang nhập nội dung. Rời màn hình học để đồng bộ tiến độ.
- Khi hai thiết bị cùng sửa kể từ lần đồng bộ trước, ứng dụng dừng và cho chọn bản. Không tự ghép lịch ôn, xóa hay nhập thẻ vì dễ làm mất hoặc hồi sinh dữ liệu. Có thể tải hai bản trước khi quyết định.

## Sao lưu và phục hồi

- JSON xuất trong Cài đặt luôn chứa thẻ, lịch học, bài tập và kết quả của thiết bị hiện tại; không chứa phiên đăng nhập hoặc khóa bí mật.
- Trước khi chọn bản, cả dữ liệu cục bộ lẫn bản tài khoản được lưu trong IndexedDB dưới khóa `sync-backup-*`. Nút **Tải các bản bảo vệ** tải mảng các bản này. Muốn khôi phục, lấy đối tượng `local` hoặc `remote` của bản cần dùng, lưu thành JSON và dùng Nhập bản sao JSON. Không xóa dữ liệu trang web trước khi xuất.
- Máy chủ giữ năm phiên bản trước trong `nho_snapshot_history`, chỉ chủ tài khoản đọc được theo RLS. Chủ dự án có thể hỗ trợ khôi phục qua Supabase Dashboard. Không đưa dữ liệu cá nhân vào kho GitHub công khai.
- Giới hạn một bản sao 20 MB. Tệp bài tập được đồng bộ cùng dữ liệu; bản quá lớn sẽ báo lỗi và vẫn giữ cục bộ.
- Đăng xuất giữ dữ liệu trên máy. Đăng nhập tài khoản khác luôn hỏi lại bản nào được dùng, không tự tải dữ liệu tài khoản cũ lên tài khoản mới.

## Kiểm tra trước khi công bố hoạt động

Chạy `npm ci` rồi `npm test`. Nếu cập nhật SDK, chạy `node build-sync.mjs`, commit cả bundle.

Với dự án Supabase thật:

1. Người A đăng nhập, tải bản thử lên; người B phải không thể đọc hàng của A hoặc ghi vào hàng của A. RPC không nhận ID người dùng từ client.
2. Hai phiên A cùng đọc revision N: chỉ một lệnh ghi N thành công, lệnh còn lại nhận `40001 / NHO_CONFLICT`; không mất bản đầu.
3. Thêm thẻ/nhập JSON trên thiết bị 1; thiết bị 2 nhận đúng. Xóa thẻ, gộp bộ, sửa lịch ôn và làm bài cũng phản ánh đúng.
4. Học ngoại tuyến, tải lại tab, có mạng lại: thay đổi còn và được gửi. Nếu máy khác cũng sửa, hiện lựa chọn xung đột, không ghi đè tự động.
5. Đăng xuất/đổi tài khoản, kiểm tra không tự tải dữ liệu của người trước lên. Mở hai tab cùng trình duyệt, lưu bản cũ phải bị từ chối thay vì ghi đè.
6. Khôi phục một bản bảo vệ. Kiểm tra tổng thẻ, ID, lịch ôn, logs và exerciseAttempts trước/sau.

Tài liệu: https://supabase.com/docs/guides/auth/auth-email-passwordless · https://supabase.com/docs/guides/auth/auth-smtp · https://supabase.com/docs/guides/database/postgres/row-level-security
