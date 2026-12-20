# Nhớ · Hướng dẫn bản mở rộng

## Dùng ngay

Mở http://localhost:5173/ trên máy đang chạy ứng dụng. Nếu cần khởi động lại, mở PowerShell trong thư mục có package.json với Node.js 24. Dùng `npm.cmd ci` khi cài mới, sau đó `npm.cmd run dev`. Mở đúng địa chỉ Vite hiển thị. Dùng Ctrl+C để dừng.

Trước khi chuyển địa chỉ hoặc thiết bị, vào Cài đặt → Xuất toàn bộ JSON. Mỗi địa chỉ có vùng lưu riêng. Tệp âm thanh và hình cá nhân ở kho riêng trên máy, cần giữ bản gốc để ghép lại.

## Học thử TOEIC

1. Mở Luyện TOEIC → Nhập học liệu. Chọn samples/toeic-more.json, kiểm tra 6 đoạn văn hoặc lời thoại và 6 câu hỏi. Bấm Nhập 12 mục nếu đây là lần đầu. Bốn tệp nghe mẫu đã có trong ứng dụng. Nhập thêm samples/toeic.json để có 5 câu Part 5. Có thể dùng một tệp tổng hợp Nho-TOEIC-mau.json đi kèm thay cho hai lần nhập.
2. Chọn Part. Trên điện thoại có thể vuốt thanh lọc để thấy các Part còn lại. Part 6–7 hiển thị đoạn văn cạnh câu hỏi trên máy tính và bên trên khi màn hình hẹp. Khi đoạn văn dài, cuộn trong khung văn bản. Mở Từ lạ để lưu từ trong bài đọc.
3. Khi dùng bộ đề riêng, đặt audio_file là tên tệp. Chọn Ghép tệp âm thanh khi bắt đầu, rồi chọn các tệp trên máy. Nên đặt tên riêng cho từng bản thu. Các câu chung một đoạn nghe dùng cùng audio_file. Nếu không có tệp, ứng dụng có thể dùng giọng đọc tiếng Anh trên máy với lời thoại liên kết qua passage_id. Chất lượng phụ thuộc trình duyệt và giọng đã cài. Với Part 1, chọn hình từ máy ngay ở câu hỏi. Mẫu Part 1 đã có hình. Part 2 theo mẫu dùng D bằng dấu “—” để chỉ hiện A, B, C.
4. Chế độ Thi ghi nhận lượt nghe khi bắt đầu phát. Đừng thoát giữa bản thu. Chế độ Luyện cho phép nghe lại. Trong bài thi, lời giải chỉ hiện sau khi nộp.
5. Đề đủ cần tối thiểu 6, 25, 39, 30, 30, 16, 54 câu tương ứng Part 1–7. Ứng dụng ghép từ kho theo Part, ID đoạn và ID câu. Đặt ID có thứ tự và giữ các nhóm câu cùng đoạn trong cùng một lô. Bộ mẫu nhỏ chỉ để thử từng Part. Mini test vẫn là nhóm Part 5.
6. Khi thi đề đủ, 45 phút đầu dành cho nghe, sau đó ứng dụng tự chuyển sang phần đọc trong 75 phút. Nộp sớm kết thúc cả hai phần. Ứng dụng tính điểm ước lượng theo tỷ lệ đúng của từng phần, từ 5 đến 495, làm tròn theo bước 5. Đây không phải điểm chính thức.

## Lịch và nhật ký

- Mở Hôm nay, chọn ngày trên lịch đầu trang. Ở Lịch tuần, bấm Thêm lịch, điền môn, ngày, giờ và thời lượng. Bấm buổi học để sửa hoặc xóa. Màn hình nhỏ hiển thị ngày đang chọn và những ngày có lịch trong tuần.
- Nhật ký học tổng hợp thao tác thật trong ngày theo giờ Việt Nam. Chỉ đặt lịch không làm tăng tiến độ. Mỗi lượt trả lời, nộp bài, ôn thẻ, ghi nhận thủ công và thời gian tập trung được tổng hợp từ lịch sử. Lịch tuần được lưu trong bản sao JSON. Bản sao cũ không có lịch sẽ cho lịch trống khi khôi phục.

## Đồng bộ tùy chọn

Mặc định ứng dụng dùng bộ nhớ máy. Không cần GitHub để học. Đồng bộ là thao tác thủ công. Dữ liệu ghi lên GitHub ở dạng JSON đọc được và tồn tại trong lịch sử Git. Không dùng kho Pages công khai cho dữ liệu học.

1. Sao lưu JSON trên từng máy. Dừng và lưu đồng hồ tập trung, hoàn tất bài thi đang chạy. Dùng một kho GitHub riêng tư đã có nhánh mặc định, chỉ dành cho dữ liệu. Tạo token giới hạn đúng một kho với quyền Contents đọc và ghi. Không gửi token qua chat hay đóng gói vào mã nguồn.
2. Trong Cài đặt → Đồng bộ GitHub riêng tư, nhập chủ-sở-hữu/tên-kho và token. Ứng dụng giữ token trong bộ nhớ khi mở cài đặt. Chọn ưu tiên máy này ở lần đẩy đầu, ưu tiên kho riêng khi nhận trên máy mới.
3. Xem trước, kiểm tra số lượng rồi mới chọn Ghi lên kho riêng và cập nhật máy. Tệp nho.backup.json giới hạn 1 MB trong bản này. Nếu kho thay đổi trong khi xem trước, mở lại bản xem trước. Khi vượt giới hạn, dùng xuất và khôi phục JSON.
4. Lịch sử ghép theo ID, xung đột lịch sử sẽ dừng. Học liệu, bộ thẻ, lịch và hạn mức lấy giá trị từ bên ưu tiên nếu trùng khóa. Kế hoạch mục tiêu lấy nguyên từ bên ưu tiên. Giao diện máy giữ nguyên. Mục chỉ còn ở một bên được giữ lại, kể cả khi đã xóa ở máy kia. Thao tác xóa không tự truyền sang thiết bị khác. Không chỉnh dữ liệu đồng thời trong lúc đồng bộ.

## Web và Android

- Kiểm tra bằng `npm.cmd test`, `npm.cmd run build`, `npm.cmd run preview`. Bản PWA cần mở trực tuyến một lần để lưu tài nguyên. Khi tự xuất bản, chọn Settings → Pages → GitHub Actions và đẩy mã nguồn đầy đủ gồm .github lên nhánh main.
- Cách tạo APK trên GitHub sau khi bạn tải mã nguồn lên kho ứng dụng: chọn Actions → Android APK → Run workflow. Khi hoàn tất, tải Nho-Android-debug trong Artifacts và giải nén. APK debug dành cho thử nghiệm. Khóa ký tạm có thể khác giữa các lượt dựng, cần sao lưu dữ liệu trước khi thay bản cài.
- Khi dựng trên Windows, cài JDK 21 và Android Studio cùng Android SDK Platform 35, Build Tools 35. Chấp nhận điều khoản SDK nếu đồng ý. Đặt JAVA_HOME và ANDROID_HOME phù hợp. Trong thư mục dự án, chạy `npm.cmd ci`, `npm.cmd run android`, `Set-Location android`, `.\gradlew.bat assembleDebug`. APK nằm ở app/build/outputs/apk/debug/app-debug.apk.
- Sau khi cài và mở Nhớ, nhấn giữ màn hình chính → Widget → Nhớ · Mục tiêu. Widget hiển thị ngày, chuỗi và số mục tiêu hằng ngày đã đạt. Dữ liệu được làm mới khi ứng dụng chạy, có ghi ngày để phân biệt dữ liệu cũ. Chạm widget để mở ứng dụng.

## Tệp tạo và sửa

- TOEIC dùng src/Toeic.tsx, PaperView.tsx, Listening.tsx, testsEngine.ts, schema.ts, Progress.tsx, toeic.css, next.css, samples/toeic-more.json và public/nho-demo-1.wav đến nho-demo-4.wav. Các câu mẫu tự soạn, âm thanh tổng hợp bằng giọng tiếng Anh trên máy.
- Hôm nay và lịch dùng src/Home.tsx, Planner.tsx, db.ts, import.ts và main.tsx. src/Session.tsx điều chỉnh thời điểm đăng ký bàn phím.
- Đồng bộ dùng src/SyncPanel.tsx, sync.ts, Transfer.tsx, index.html và db.ts.
- Đóng gói dùng src/native.ts, Decks.tsx, android/, capacitor.config.ts, vite.config.ts, package.json, package-lock.json, .gitignore và .github/workflows/android.yml.
- Kiểm thử bổ sung nằm trong tests/extension.test.ts.

## Kiểm tra lại

- Thử cả Luyện và Thi. Tải lại sau khi phát âm thanh, thử câu sai, đánh dấu, xem lại và sửa lỗi. Đối chiếu thống kê theo Part.
- Thử đổi ngày, thêm lịch, sửa thời lượng, xóa lịch và kiểm tra JSON xuất.
- Thử giao diện tối và tải lại sau khi ngắt mạng trong bản preview.
- Môi trường kiểm tra dùng Chrome mô phỏng điện thoại, đồng hồ mô phỏng và GitHub giả lập. Chưa kết nối kho cá nhân, chưa xuất bản. Đã đồng bộ tài nguyên Capacitor và kiểm tra cấu trúc XML. Chưa biên dịch APK hoặc chạy widget trên Android thật vì SDK chưa được chấp nhận điều khoản trên máy này.
