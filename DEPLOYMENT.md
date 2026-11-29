# GitHub Pages — tự cập nhật web Nhớ

## Cấu hình đã có

Workflow `.github/workflows/pages.yml` chạy mỗi khi có commit lên `main`, hoặc chạy thủ công từ Actions. Quy trình chạy `npm test`, đóng gói duy nhất thư mục `dist`, rồi xuất bản bằng GitHub Pages. Nếu kiểm tra thất bại, không triển khai phiên bản đó. Không cần Vercel hay token riêng.

Chưa xác nhận lượt xuất bản đầu tiên. Kho phải được chuyển sang Public và bật Pages theo các bước dưới đây. Khi kho còn Private, bước deploy sẽ được bỏ qua.

## Thiết lập một lần

1. Repository Settings → General → Danger Zone → Change repository visibility → Public. Việc này công khai mã nguồn và lịch sử commit.
2. Repository Settings → Pages → Build and deployment → Source → GitHub Actions.
3. Mở Actions → Publish Nho to GitHub Pages → Run workflow, chọn main. Hoặc tạo commit mới trên main sau khi hoàn tất hai bước trên.
4. Chờ job build và deploy thành công, mở URL từ kết quả deployment và kiểm tra mục Bài tập.
5. Đẩy thay đổi tiếp theo lên main và xác nhận một lượt tự triển khai thành công.

Địa chỉ dự kiến sau khi bật Pages: https://zeuskingpk.github.io/nho-learning/ . Chỉ coi website đã hoạt động sau khi job deploy thành công.

## Dùng nhiều tài khoản ChatGPT

Mỗi tài khoản ChatGPT kết nối GitHub có quyền ghi vào kho này đều có thể sửa mã. Public cho phép đọc, không tự cấp quyền ghi cho mọi người. Thay đổi phải được commit hoặc hợp nhất vào main mới cập nhật web. Luôn đọc AGENTS.md và lấy mã mới nhất trước khi sửa.

## Dữ liệu học

Website dùng IndexedDB trong trình duyệt, không có backend đồng bộ. Địa chỉ GitHub Pages có kho dữ liệu riêng so với chatgpt.site: xuất JSON trên web cũ và nhập vào web mới một lần để chuyển thẻ và tiến độ. Các lần nâng cấp sau vẫn giữ cùng URL. Giữ web cũ đến khi kiểm tra dữ liệu đã chuyển đủ.

Không đưa file sao lưu người học, token hoặc mật khẩu vào Git. Kho mã và artifact triển khai chỉ chứa chương trình, thư viện và tài liệu dự án.

Cấu hình vercel.json cũ không được workflow GitHub Pages sử dụng.

Tài liệu: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
