# Triển khai tự động từ GitHub

## Trạng thái

Đã có vercel.json. Chưa hoàn tất kết nối tài khoản Vercel, nhập dự án và xác minh lượt triển khai đầu tiên. Chỉ có file cấu hình không đồng nghĩa web đã tự cập nhật.

## Thiết lập một lần

1. Kết nối Vercel với tài khoản GitHub zeuskingpk và cấp quyền kho nho-learning.
2. Import kho này vào một dự án Vercel. Giữ Root Directory ở thư mục gốc, Production Branch là main.
3. Cấu hình trong vercel.json chạy npm test rồi xuất bản thư mục dist. Không có thư viện cần cài thêm.
4. Kiểm tra quyền truy cập website trước khi xuất bản. Kho mã riêng tư không tự làm website triển khai thành riêng tư.
5. Triển khai và kiểm tra web; đẩy một thay đổi thử lên main rồi xác nhận lượt triển khai tự động thành công.

## Dùng nhiều tài khoản ChatGPT

Mỗi tài khoản ChatGPT cần kết nối GitHub có quyền truy cập kho này. Nếu dùng Vercel Hobby, nên dùng cùng tài khoản GitHub zeuskingpk (liên kết với chủ dự án Vercel) để tạo commit. Các tài khoản GitHub khác có thể bị Vercel chặn triển khai do yêu cầu tác giả commit; không giả danh tác giả commit để tránh giới hạn này.

Sau khi kết nối Git thành công, thay đổi đưa vào main sẽ kích hoạt triển khai production. Nhánh khác có thể tạo bản preview. Nếu kiểm tra thất bại, lượt triển khai mới dừng; sửa lỗi trước khi xuất bản lại.

## Dữ liệu học và địa chỉ web

Web hiện tại trên chatgpt.site không tự đổi sang Vercel. Địa chỉ mới có kho IndexedDB riêng: xuất JSON ở web cũ và nhập vào web mới để chuyển thẻ cùng tiến độ. Không xóa web cũ trước khi kiểm tra dữ liệu đã chuyển đủ. Không đưa bản sao lưu vào GitHub.

Tài liệu: https://vercel.com/docs/git và https://vercel.com/docs/project-configuration/vercel-json
