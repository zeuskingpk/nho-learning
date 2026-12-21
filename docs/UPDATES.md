# Cập nhật Nhớ trên điện thoại

Trong Cài đặt, bấm **Kiểm tra cập nhật**. Lưu và thoát bài trước khi áp dụng. Không gỡ bản cũ hoặc xóa dữ liệu trang.

- Web cài từ trình duyệt dùng service worker. Nếu có phiên bản đang chờ, bấm **Cập nhật và tải lại**. Có thể đóng mọi thẻ Nhớ và mở lại để trình duyệt chuyển phiên bản.
- Android cài từ APK dùng **Cập nhật Android**. Khi Android hỏi quyền cài ứng dụng từ Nhớ, người dùng tự quyết định. Nếu cho phép, quay lại và bấm lần nữa. Xác nhận trong trình cài đặt. Nếu chữ ký khác, dừng và giữ nguyên bản đang dùng.

## Chuẩn bị bản phát hành Android

1. Kiểm tra chứng thư bản hiện có bằng apksigner verify --print-certs. Bản debug dựng trên máy tạm có thể không còn khóa riêng tương ứng. Không dùng bản ký khác để thay thế trực tiếp. Nếu không giữ được khóa cũ, phải có kế hoạch sao lưu và thử phục hồi riêng trước khi chuyển ứng dụng. Tệp học liệu nhập riêng cần được giữ cùng bản sao lưu.
2. Dùng khóa cố định, lưu an toàn ngoài Git. Tác vụ Android APK ở chế độ signed cần bốn bí mật NHO_KEYSTORE_BASE64, NHO_STORE_PASSWORD, NHO_KEY_ALIAS, NHO_KEY_PASSWORD. Chỉ chạy từ mã nguồn đã duyệt. Tác vụ chỉ dựng tệp và không phát hành.
3. Mỗi bản tăng versionCode và versionName trong android/app/build.gradle. Với mã N, chỉ phát hành khi được phép, dùng GitHub Release ổn định có thẻ android-N và đính kèm trực tiếp Nho-Android-N.apk đã ký. Cần có SHA-256 do GitHub cung cấp, kích thước tối đa 100 MiB. Bản đầu tiên có nút là mã 3. Không dùng tệp ZIP hay APK debug.
4. Thử trên máy Android thử nghiệm với hai mã kế tiếp cùng khóa. Kiểm tra từ chối quyền, hủy cài, chữ ký sai, mạng ngắt và mở lại bài sau cập nhật. Nút kiểm tra 100 bản phát hành gần nhất. Không gửi tiến độ học tới GitHub khi kiểm tra.

Kiểm thử web sau khi chạy npm run build và mở preview cổng 48138 bằng node tests/update-browser.cjs. Nhánh Android trong phép thử này mô phỏng phản hồi GitHub và cầu nối Android.
