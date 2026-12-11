# Nhớ — Ôn tập và bài tập

Ứng dụng học tập tiếng Việt, giao diện tối và responsive. Chạy trên trình duyệt; dữ liệu học lưu trong IndexedDB của từng trình duyệt, có đồng bộ tự động qua kho GitHub riêng tư.

## Tính năng

- Bộ thẻ được nhóm theo môn học, có nhập thẻ hàng loạt.
- Lật thẻ, lịch ôn SM-2, mức thuần thục và tiến độ học.
- Thẻ ôn Toán không dùng trắc nghiệm ABCD tự sinh.
- Bài tập: nhập TXT, DOCX, PDF có lớp văn bản; tách đề và lựa chọn A/B/C/D, xem và sửa trước khi lưu.
- Thời gian làm bài tùy chỉnh 1–300 phút, lưu lựa chọn, tự nộp khi hết giờ; chỉ chấm câu có đáp án đúng đã cung cấp.
- Sao lưu và khôi phục JSON, công thức LaTeX bằng KaTeX.

PDF scan/ảnh chưa được hỗ trợ. Công thức Word/PDF, hình, bảng và đề nhiều cột cần kiểm tra lại sau khi nhập.

## Cấu trúc

- `dist/`: toàn bộ website tĩnh, gồm thư viện đóng gói và giấy phép đi kèm.
- `*.test.mjs` và `test.mjs`: kiểm tra thuật toán, nhập dữ liệu, lịch ôn và bài tập.
- `serve.mjs`: máy chủ xem thử tại máy phát triển.
- `build-standalone.mjs`: đóng gói thành một file HTML.

## Phát triển

Cần Node.js để chạy các lệnh dành cho lập trình viên; người học chỉ cần mở website.

```sh
npm test
npm start
node build-standalone.mjs Nho.html
```

Đã có workflow GitHub Pages: khi kho công khai và Pages được bật với nguồn GitHub Actions, mỗi commit vào `main` sẽ chạy kiểm tra rồi triển khai thư mục `dist`. Xem [DEPLOYMENT.md](DEPLOYMENT.md) để kích hoạt và kiểm tra lượt xuất bản đầu tiên. Cấu hình này không cập nhật địa chỉ Sites cũ.

## Dữ liệu người học

Không đưa bản sao lưu JSON cá nhân vào Git. Xuất dữ liệu tại Cài đặt & sao lưu trước khi đổi địa chỉ web hoặc trình duyệt. Sau khi chuyển, nhập JSON ở địa chỉ mới. Chỉ đổi tài khoản ChatGPT không đồng bộ dữ liệu học giữa các trình duyệt hay thiết bị.

## Làm việc bằng nhiều tài khoản

Mỗi tài khoản hoặc phiên trợ lý cần được kết nối với GitHub có quyền truy cập kho này. Luôn lấy bản mới nhất trước khi sửa, tạo nhánh riêng và hợp nhất thay đổi sau khi kiểm tra. Giữ một kho mã và một địa chỉ triển khai cố định.


## Đồng bộ tài khoản (chờ cấu hình)

Mã đồng bộ tùy chọn dùng Supabase đã có trong `dist/cloud-sync.js`. Khi `dist/sync-config.js` chưa được điền, web tiếp tục chỉ lưu cục bộ. Xem [SYNC-SETUP.md](SYNC-SETUP.md) để kích hoạt, kiểm tra phân quyền và chuyển dữ liệu lần đầu. Chưa coi đồng bộ là hoạt động cho tới khi kiểm tra trên dự án thật.

## Bộ thẻ tích hợp sẵn

`dist/public-catalog.js` chứa nội dung công khai của 60 thẻ, không chứa lịch ôn, tiến độ, tài khoản hoặc tệp bài tập riêng. Mở web lần đầu là có các bộ thẻ; không cần đăng nhập. Toán A1 được gộp thành Chương 1 (23 thẻ) và Chương 2 (30 thẻ).

`dist/catalog.js` thêm nội dung còn thiếu và gộp các ID bộ theo chủ đề cũ, giữ nguyên ID thẻ, nội dung người dùng đã sửa và tiến độ. Metadata `publicCatalog` ghi nhận các thẻ đã nhận, nên thẻ bị xóa không tự xuất hiện lại sau khi tải trang. Khi khôi phục bản sao cũ chưa có metadata, nội dung có sẵn được bổ sung một lần.

Để phát hành thẻ mới tới mọi thiết bị: bổ sung nội dung đã được phép công khai vào catalog, dùng ID ổn định mới và tăng version; commit lên main. Đây là cập nhật nội dung qua GitHub, không phải đồng bộ các chỉnh sửa cá nhân. Thẻ thêm trên trình duyệt chỉ chuyển thiết bị bằng đồng bộ tài khoản hoặc JSON. Đăng nhập vẫn là tùy chọn cho dữ liệu riêng.

## Tự đồng bộ giữa thiết bị

Đăng nhập được ghi nhớ; có thể đặt mật khẩu từ tài khoản đã đăng nhập rồi dùng email/mật khẩu trên thiết bị khác. Người dùng tự đặt mật khẩu trong web, không lưu mật khẩu trong mã. Dùng cố định Chrome/Safari thay vì trình duyệt trong Messenger.

Gửi sau khi lưu (debounce 1,2 giây), kể cả đang học; kiểm tra dữ liệu mới mỗi 10 giây khi tab đang hiện. Thiết bị chỉ có bộ thẻ mặc định tự tải bản tài khoản. Hai phía sửa các bản ghi độc lập được ghép theo ID và giữ lịch sử; cùng sửa một bản ghi khác nhau hoặc xóa bộ đang được thêm thẻ vẫn cần chọn để tránh mất dữ liệu. Nhận thay đổi hoãn đến khi rời màn hình học/soạn; gửi tiến độ không bị chặn. Cần mạng để trao đổi, dữ liệu ngoại tuyến vẫn lưu cục bộ.

## Trả lời bằng vuốt

Thẻ lật: vuốt phải là đã nhớ, vuốt trái là chưa nhớ (hoặc phím mũi tên khi đang học). Lưu thành công mới chuyển câu; lưu thất bại giữ kết quả để thử lại. Có vùng vuốt riêng bên dưới cho thẻ chứa công thức cần cuộn ngang. Không còn bốn mức Lại/Khó/Được/Dễ trong giao diện.

Các câu trả lời mới dùng lịch thích ứng theo mức thuần thục: đúng qua nhiều lượt giãn 1–30 ngày, sai hẹn 10 phút và giảm điểm. Kết quả vuốt có format flash và auto:false để phân biệt xác nhận của người học với kiểm tra đáp án tự động. Lịch cũ không thay đổi trước khi thẻ được trả lời lại; sao lưu/đồng bộ chấp nhận lịch sử flash mới.

Học liên tục: phiên học đi qua toàn bộ bộ thẻ, sau đó ưu tiên thẻ vừa trả lời sai/chưa nhớ, xen kẽ để tránh lặp ngay một thẻ khi có lựa chọn khác. Ngày đến hạn và mục tiêu mỗi ngày không chặn phiên học. Vuốt trên công thức dài vẫn trả lời; mất pointer capture từ phần tử con trên màn hình cảm ứng không hủy cử chỉ.

## Đồng bộ GitHub riêng tư

- Mở Cài đặt & sao lưu → Đồng bộ qua GitHub. Dùng kho riêng tư `zeuskingpk/nho-data`, không phải kho mã nguồn công khai.
- Mỗi thiết bị dùng một fine-grained personal access token chỉ chọn `nho-data`, quyền Contents: Read and write (Metadata read được GitHub thêm tự động). Khóa được lưu riêng trong IndexedDB, không đưa vào export JSON, bản bảo vệ hoặc commit mã nguồn. Khi hết hạn cần tạo khóa thay thế.
- Tệp `nho-data.json` chứa toàn bộ snapshot học: bộ thẻ, thẻ tự thêm, bài tập, lịch và tiến độ. API GitHub kiểm tra SHA trước khi ghi để tránh ghi đè bản vừa được thiết bị khác cập nhật. Kho phải luôn Private.
- Gửi sau 2 giây ngừng thao tác hoặc tối đa 10 giây khi học liên tục; kiểm tra mới mỗi 15 giây khi web ở phía trước. Ngoại tuyến giữ dữ liệu cục bộ và thử gửi khi có mạng. Dữ liệu nhận về được áp dụng ở ranh giới chuyển câu; không chờ mạng khi vuốt. Khi đang làm bài tập hay soạn thẻ, hoãn áp dụng tới khi rời màn hình đó.
- Thiết bị mới tự nhận bản GitHub. Nếu chưa có mốc đồng bộ, tự ghép nội dung riêng có ID mới và lịch sử học, ưu tiên nội dung GitHub khi trùng ID, không khôi phục thẻ mặc định đã xóa. Có mốc chung thì tự ghép các thay đổi độc lập và phát lại lịch sử học trên cả hai thiết bị. Cùng sửa một trường khác nhau thì GitHub thắng; xóa bản ghi đã có ở mốc chung thắng việc sửa bản ghi đó. Giữ bản bảo vệ trước khi tự xử lý nội dung xung đột. Không hiện lựa chọn bản máy/bản GitHub.
- GitHub là dịch vụ đồng bộ hoạt động duy nhất. Không khởi chạy Supabase; dữ liệu kết nối cũ vẫn giữ trên thiết bị, không xóa. Ghi nhận upload không thay thế các câu trả lời phát sinh trong lúc đang gửi.
- Bộ kiểm tra dùng API GitHub giả lập và hai IndexedDB độc lập, không tải dữ liệu riêng hoặc khóa thật lên môi trường kiểm thử.


## Linh vật, EXP tiếng Anh và chuỗi lửa

- Dùng sprite sheet do chủ ứng dụng cung cấp, ô 192 × 208 px; CSS chọn khung hình cho giận nhẹ, vui, học và chào. Chưa trả lời câu nào trong ngày thì linh vật giận nhẹ. Có lựa chọn tắt âm thanh hoặc chuyển động; tôn trọng reduced motion của thiết bị. Âm thanh Web Audio chỉ bắt đầu sau thao tác của người dùng.
- Mỗi từ/cụm từ tiếng Anh đạt mức thuần thục 85% lần đầu nhận 1 EXP, mỗi 20 EXP lên một cấp. Chuẩn hóa chữ hoa/thường, khoảng trắng, dấu câu cuối để tránh cộng lại cùng từ ở nhiều bộ. Tiếng Anh nằm ở mặt đã cấu hình của bộ thẻ; Toán và môn khác không nhận EXP. Điểm thuần thục vẫn dùng thuật toán hiện có, chặn tăng điểm do lặp nhanh trong một phút.
- EXP tích lũy không bị trừ khi quên/xóa thẻ. Tab Tiến độ phân biệt tổng từ từng đạt mốc với từ đang nhớ vững và có tìm kiếm. Nâng cấp tự ghi nhận các thẻ tiếng Anh hiện đã đạt mốc, giữ nguyên ID, lịch ôn và lịch sử.
- Trường `companion` trong snapshot gồm `version: 1`, `awards: [{key, word, at}]` và `days: [YYYY-MM-DD]`. Ngày học tính cố định theo giờ Việt Nam; mọi môn và bài tập đã nộp có câu trả lời đều giữ lửa. Ghép hai thiết bị bằng hợp của khóa từ/ngày học, không cộng trùng EXP, không mất chuỗi khi học ngoại tuyến trên hai máy.
- EXP, từ đã thuần thục, ngày học và lựa chọn trải nghiệm nằm trong cùng dữ liệu đồng bộ GitHub riêng tư; không đưa lịch sử cá nhân vào kho mã nguồn công khai. Chỉ báo trên linh vật phân biệt đang chờ gửi, đã lưu GitHub và lỗi kết nối. Điện thoại cần kết nối cùng kho và mở web có mạng để nhận bản mới.
- `companion.test.mjs` kiểm tra cấp EXP, chuyển đổi dữ liệu cũ, mốc ngày Việt Nam, trùng từ, ghép lượt học/EXP giữa hai thiết bị, khôi phục IndexedDB và nội dung gửi GitHub. Kiểm tra giao diện trên máy tính và viewport điện thoại 390 px: giận/chào/vui, vuốt chuyển câu, trả lời đúng, giữ lửa và lưu lựa chọn âm thanh.


## Kiểm tra chế độ một bản GitHub

`github-authority.test.mjs` kiểm tra việc tự xử lý nội dung cạnh tranh theo từng trường, giữ sửa đổi độc lập, gộp lượt học/EXP/ngày học, tôn trọng xóa, ghép bài tập, phục hồi ngoại tuyến, HTTP 409, câu trả lời phát sinh trong lúc upload và chuyển câu không gọi mạng. Không có thao tác chọn nguồn dữ liệu. Kiểm tra thực tế giao diện bằng Chrome xác nhận chỉ còn “Một bản chung trên GitHub” và tự đồng bộ thành công.

Lưu ý: trình duyệt vẫn cần bộ nhớ tạm để không mất thao tác khi mất mạng. “Một bản” là một nguồn dùng chung trên GitHub, không phải bỏ IndexedDB. Không thể gửi khi thiết bị tắt/không có mạng. Cần mở web ở mỗi thiết bị đã kết nối cùng kho; khóa hết hạn vẫn phải kết nối lại. Mọi upload dùng SHA để tránh ghi đè cập nhật vừa tới từ máy khác.


## Nghe phát âm tiếng Anh

Sau khi lưu câu trả lời tiếng Anh (đúng hoặc sai), phần kết quả có nút loa để nghe từ/cụm từ. Thẻ vuốt vẫn chuyển câu tự động, nhưng giữ nút “Nghe lại từ vừa học” phía trên câu tiếp theo. Không phát trước khi trả lời, không tự đọc, không cộng điểm hoặc thêm lượt học khi nghe. Đọc mặt tiếng Anh đã cấu hình của bộ thẻ; các môn khác không có nút loa.

Dùng Speech Synthesis của thiết bị, ưu tiên giọng en-US và tốc độ 0.9. Bấm khi đang đọc để dừng; có thể nghe lại sau khi kết thúc. Dừng khi chuyển câu, rời màn hình hoặc ẩn tab. Không cần khóa API hay tài khoản dịch vụ âm thanh; khả năng phát và dùng ngoại tuyến phụ thuộc giọng tiếng Anh của thiết bị. Báo lỗi rõ nếu không có giọng hoặc trình duyệt không hỗ trợ. Âm thanh đọc do bấm loa độc lập với tùy chọn âm thanh hiệu ứng linh vật.

Kiểm tra bằng `pronunciation.test.mjs`: đúng mặt tiếng Anh, chọn giọng Anh thay vì giọng Việt mặc định, không phát tự động, hủy lời đọc cũ, nghe lại và xử lý giọng chưa sẵn sàng. Kiểm tra Chrome: trả lời gõ, vuốt tự chuyển, nghe lại từ vừa học và giao diện 390 px.


## Học bằng bàn phím

Ở câu viết, Enter lần đầu kiểm tra đáp án; sau khi lưu kết quả, Enter lần nữa chuyển câu. Nút Câu tiếp theo nằm đầu phần kết quả và được đưa vào tầm nhìn, kể cả trên điện thoại. Câu trắc nghiệm trong buổi ôn nhận A/B/C/D (cả chữ thường) hoặc 1/2/3/4, tương ứng các lựa chọn đang hiện. Chọn bằng phím dùng cùng quy trình lưu/chấm như bấm đáp án. Không nhận phím tắt khi đang gõ, mở hộp thoại, giữ phím, dùng tổ hợp Ctrl/Alt/Meta hoặc đã trả lời; phím Enter trên nút loa vẫn điều khiển phát âm.


## Taylor–Maclaurin (catalog v3)

Thêm 27 thẻ từ hai trang Tong_hop_Taylor_Maclaurin_KMA.pdf vào Chương 2 hiện có (57 thẻ), không tạo bộ lẻ. Bao gồm công thức tổng quát/phần dư, sáu khai triển cơ bản, bảy khai triển bổ sung, hàm hợp, Taylor tại 1, lấy đạo hàm từ hệ số và hai giới hạn. Các kiến thức cảnh báo đã có không tạo thẻ trùng. Mỗi thẻ có LaTeX, nhãn chủ đề và trang nguồn. Catalog chỉ thêm ID mới, giữ nguyên thẻ đã sửa/xóa và tiến độ; nội dung mới đi cùng snapshot GitHub riêng tư qua cơ chế đồng bộ hiện có.

## Deadline theo bộ thẻ

- Hôm nay / Tiến độ học → Đặt deadline, hoặc mở bộ thẻ → Deadline của bộ. Mỗi bộ có một hạn riêng, được sửa hoặc bỏ mà không xóa thẻ/lịch sử.
- `deck.deadline` tùy chọn: `{date: "YYYY-MM-DD", warningDays: 3}`; `null` nghĩa là bỏ hạn. Dữ liệu cũ không có trường này vẫn hợp lệ, không cần viết lại hay tạo deadline tự động.
- Hạn kết thúc ở nửa đêm sang ngày kế tiếp theo UTC+7. Cảnh báo đỏ từ trước hạn `warningDays` ngày (1–30), tiếp tục đỏ khi quá hạn và chưa hoàn thành. Có chữ/trạng thái ngoài màu. Kiểm tra lại mỗi phút khi web mở và khi quay lại tab.
- Hoàn thành khi bộ có ít nhất một thẻ và mọi thẻ hiện có đã được đánh giá, thuần thục từ 85%. Đây là tiến độ hiện tại, không tuyên bố đã hoàn thành đúng hạn trong quá khứ. Thêm thẻ hoặc quên có thể làm giảm tiến độ. Mục tiêu thẻ/ngày là gợi ý; không khóa phiên học.
- Deadline đi cùng decks trong JSON, IndexedDB và snapshot GitHub riêng tư. Ghép thay đổi độc lập với tiến độ; cùng sửa deadline khác nhau dùng giá trị GitHub như quy tắc đồng bộ hiện có. Không thêm deadline cá nhân vào public catalog.
- `deadlines.test.mjs`: ngày không hợp lệ/năm nhuận, ranh giới UTC+7, cảnh báo trước hạn/quá hạn, bộ rỗng, mốc 85%, thêm/quên thẻ, ghép hai thiết bị, xóa hạn, sao lưu JSON và payload GitHub. Chrome trên dữ liệu localhost riêng: tạo/sửa/bỏ, chọn bộ Toán, tải lại, cảnh báo đỏ và trạng thái bình thường, bố cục 390 px, không lỗi console. Không gửi email hoặc thông báo nền khi đóng web.

## Android widget 1.0.0

Bản cài đã ký ở `dist/downloads/NhoWidget.apk`, hướng dẫn ở `dist/widget.html`, có liên kết từ Cài đặt. Mã Java/Gradle trong `android-widget`, pipeline build APK riêng và kiểm tra đối chiếu với hàm tính của web. Widget chỉ đọc GitHub; không chứa token/dữ liệu người dùng, không thay đổi snapshot. Thông tin nền tảng, giới hạn cập nhật, lưu khóa và hướng dẫn phát hành ở `android-widget/README.md`.

Bản 1.0.0 được build từ commit f139a13e6847189fa2773873fb4bca3b6688899a, đã qua Android unit tests/Lint, ký release và xác minh v2/v3. Trang tải kiểm tra ở 390 px. Chưa có kiểm tra cài/chạy trên Android thật. Khóa ký bản này được lưu riêng trên máy của chủ dự án trong `C:/Users/Admin/Documents/Codex/private/nho-widget-signing`; giữ khóa đó cho các bản nâng cấp, không đưa thư mục này hoặc password lên GitHub.


## Pha học từ mới — bước 2: dữ liệu (chưa bật L0–L3)

`dist/vocabulary-model.js` bổ sung `vocabularyVersion: 1` vào snapshot. `version: 1` ngoài cùng, IndexedDB `nho-learning` / store `data`, ID thẻ và bộ thẻ giữ nguyên để app/widget hiện có đọc được. `word` và `meaning_vi` là góc nhìn qua `vocabularyWord(card, deck)` từ `front` / `back` theo `englishSide`, không lưu một bản nội dung trùng dễ bị lệch khi sửa thẻ. `due` và `logs` tiếp tục dùng trường hiện tại.

Các trường mới trên thẻ Tiếng Anh (không tạo cho Toán/môn khác hoặc bộ có `englishSide: off`):

| Nhóm | Trường | Giá trị |
| --- | --- | --- |
| `vocabulary` | `ipa`, `pos`, `mnemonic`, `audioUrl` | Chuỗi; mặc định rỗng. Audio HTTPS hoặc đường dẫn assets; chưa tải/phát ở bước 2. |
| `vocabulary` | `examples` | Mảng 0–2 câu ví dụ đã có; không bịa câu còn thiếu. |
| `vocabulary` | `collocations` | Mảng chuỗi; mặc định rỗng. |
| `learning` | `state` | `new`, `learning`, `review`, `relearning`. |
| `learning` | `step` | `L0`–`L3`; `null` khi ôn. Từ mới khởi tạo `L0`. |
| `learning` | `sessionId` | Chuỗi ID hoặc `null`; chưa tạo buổi học ở bước này. |
| `learning` | `sessionErrors`, `skillErrors` | Số lỗi trong buổi; `{meaning: 0, listening: 0, spelling: 0}`. Không suy đoán kỹ năng sai từ lịch sử cũ. |
| `learning` | `deferredUntil` | Mốc mili giây để tạm nghỉ; mặc định `0`. |

Migration thuần, không sửa đầu vào và chạy lại cho cùng kết quả. Chỉ sao chép các dòng ghi chú có nhãn chính xác `IPA:`, `Từ loại / cấu trúc:`, `Ví dụ:`; ghi chú gốc được giữ nguyên. Thẻ có bằng chứng từng ôn (`seen`, repetitions, proficiency hoặc nhật ký trả lời) vào `review`; không đổi hạn ôn, hệ số dễ, điểm, nhật ký, deadline, EXP hay chuỗi ngày. Dùng tiếp màn hình ôn cũ cũng cập nhật nhãn mới → ôn khi đã trả lời, không thay thuật toán chấm/lập lịch.

Chuyển đổi tại mở app, lưu thẻ/nhập JSON và trước khi gửi snapshot GitHub. Bản trước migration được ghi nguyên vẹn cùng giao dịch IndexedDB (`sync-backup-*`, lý do `vocabulary-v1`), có thể tải qua Cài đặt → Đồng bộ → Tải bản bảo vệ. Không đặt dữ liệu cá nhân vào mã công khai. Các định dạng mới không hợp lệ hoặc phiên bản chưa hỗ trợ bị từ chối trước khi ghi. Sao lưu JSON cũ và mới đều đọc được. Thông tin từ vựng được ghép theo từng trường, tiến trình buổi học là một khối nhất quán; xử lý sự kiện học L0–L3 đồng thời sẽ được bổ sung cùng engine ở bước sau.

Kiểm tra: `node --test vocabulary-model.test.mjs`, sau đó `npm test`. Bộ kiểm tra bao gồm toàn bộ catalog, nội dung tùy chỉnh, lịch ôn cũ, migration lặp, JSON cũ/mới, ghi kèm bản bảo vệ, tab cũ ghi chồng, ghép hai thiết bị và chống vòng lặp upload do migration.

Kiểm tra bằng tay: ghi lại số bộ/thẻ và tiến độ của một thẻ đã học; mở lại bản mới và đối chiếu. Xuất JSON để thấy `vocabularyVersion`, `vocabulary`, `learning` mới; không cần nhập lại file này. Việc khôi phục JSON để thử chỉ làm trên hồ sơ thử riêng vì nút khôi phục vốn thay toàn bộ dữ liệu sau xác nhận. Màn hình học chưa thay đổi ở bước 2.


## Pha học từ mới — bước 3: hàng đợi trong buổi (chưa nối giao diện)

`dist/learning-queue.js` là engine thuần, không gọi mạng, không ghi IndexedDB và không sửa `due`, lịch sử ôn, EXP hoặc thẻ đầu vào. Các hàm nhận/trả dữ liệu JSON để giao diện bước 4 lưu qua lớp lưu trữ hiện có. Engine chưa tự lưu phiên học lên GitHub; tích hợp lưu và ghép phiên sẽ làm cùng giao diện, không ghi vào kho dữ liệu cá nhân ở bước 3.

- `createLearningSession(state, {id, now, batchSize: 5, deckId})`: chọn tối đa 5 từ Tiếng Anh, ưu tiên bước đang học, loại từ còn bị tạm nghỉ, bỏ thẻ trùng cùng từ chuẩn hóa. ID buổi và thời điểm do bên gọi cung cấp, không có ngẫu nhiên hoặc đồng hồ ngầm trong logic. Từ ôn cũ làm thẻ xen, ưu tiên hạn sớm.
- `nextLearningQuestion(session)`: câu hiện tại có token ổn định; gọi lại không tăng lượt. L0 → L1 sau ít nhất 3 lượt thẻ khác; L1 đúng → L2 sau 5; L2 đúng → L3 sau 8. Khoảng cách là lượt thẻ đã hoàn thành xen giữa, không bắt buộc là 8 từ khác nhau. Không dùng hai thẻ trùng cùng từ để lách khoảng cách.
- Nếu chưa đủ khoảng cách, chèn thẻ ôn cũ. Nếu không có thẻ xen khác, giảm khoảng cách và trả về `shortened` cùng thông báo rõ. Không bao giờ lặp ngay một từ. Chỉ còn một từ có thể hỏi thì trả `needs-other-words` cùng phiên học còn nguyên để UI chuyển nhóm/bổ sung thẻ ôn.
- `answerLearningQuestion(session, {token, rating, now, skill})`: L0 nhận `continue`; bước kiểm tra nhận `good`, `hard` hoặc `again` từ hàm chấm ở bước sau. Sai L1 → L1, sai L2 → L1, sai L3/kiểm tra cuối → L2. `feedback.reveal` yêu cầu giao diện hiện lại đáp án trong cùng lượt, không biến phần giải thích thành lần hỏi trùng tiếp theo. Cộng đúng một lỗi mỗi câu sai; lần thứ 3 tạm nghỉ đến 00:00 ngày kế tiếp, UTC+7.
- Khi tất cả từ đang học đã qua L3 (hoặc tạm nghỉ), chạy lượt gõ tự do `final`. Chỉ trả kết quả tốt nghiệp sau lượt này. Một từ sai cuối buổi quay lại học; từ đã tốt nghiệp có thể làm thẻ luyện xen ở đuôi buổi, không tốt nghiệp/cộng EXP lần nữa. 0–1 lỗi: kết quả `good`; 2 lỗi: `hard`. Chưa thay lịch ôn; việc nối lịch ôn thuộc bước 6.
- `learningSessionSummary` trả các từ đã tốt nghiệp, từ khó/tạm nghỉ và từ chưa xong. Không thêm lượt học hoặc ngày lửa chỉ vì xem kết quả.
- `validateLearningSession` kiểm tra snapshot phiên; giữ nguyên token, vị trí hàng đợi, lỗi và khoảng cách qua JSON round-trip. Gửi lại token đã lưu là thao tác không đổi dữ liệu, tránh đếm đôi khi bấm nhanh hoặc thử lại.

Kiểm tra tự động: `node --test learning-queue.test.mjs`. Bao gồm khoảng cách chính xác, lùi bước, lượt cuối, ranh giới ngày UTC+7, 1/2/5 từ, thẻ trùng, tiếp tục từ JSON, gửi trùng, 80 chuỗi trả lời tái lập và không làm thay đổi dữ liệu gốc. Chấm chính tả/đồng âm vẫn để bước 5; giới hạn từ mới và thứ tự ôn toàn ngày để bước 7.

Kiểm tra bằng tay khi chưa có giao diện: chạy `node scripts/demo-learning-queue.mjs`. Bảng minh họa 5 từ mới và 2 từ ôn, cột bước và số thẻ xen giữa; kết quả cuối phải có 5 từ tốt nghiệp, không có từ liền nhau trùng và không bỏ qua lượt `final`. Chỉ dùng dữ liệu mẫu trong script, không đọc thẻ hay tiến độ thật. Giao diện web/app hiện tại chưa gọi engine này nên chưa có nút học mới ở bước 3.


## Bước 4 — Học từ mới L0–L3

Trong **Bắt đầu học → Tiếng Anh**, chọn **Học từ mới** ở bộ muốn học. Nhóm tối đa 5 từ đi qua làm quen, chọn nghĩa (A–D/1–4), nghe rồi gõ có gợi ý chữ đầu, gõ theo nghĩa và lượt chốt cuối nhóm. Nút kiểm tra/câu tiếp theo nằm dưới cùng trên màn hình điện thoại; Enter gửi đáp án, Enter tiếp chuyển câu. Chỉ dùng ví dụ/IPA đã có trên thẻ.

- `vocabulary-ui.js` / `vocabulary.css`: màn hình, phím tắt, nút loa và điều khiển di động. Bài nghe không đưa từ/nghĩa vào HTML trước khi chấm.
- `learning-audio.js`: file audio trước, TTS en-US dự phòng, `voiceschanged`, nghe chậm 0,7×. Không tự phát; bài L2 có 1 lần đầu + 3 lần nghe lại. Nếu không khởi động được âm thanh thì không trừ lượt nghe.
- `learning-session-store.js`: bản buổi học trong `vocabularySessions[]` cùng snapshot hiện có. Lưu câu đang làm, lựa chọn, số lần nghe, phản hồi và hàng đợi. Dữ liệu mới tự vào JSON sao lưu và cơ chế GitHub đã kết nối; không lưu token trong snapshot. Khi hai thiết bị trả lời cùng một câu, giữ nguyên một nhánh hợp lệ theo quy tắc GitHub, bản xung đột vẫn nằm trong bản sao lưu bảo vệ hiện có. Khuyến nghị chuyển thiết bị sau khi đồng bộ xong.
- Mỗi lượt thêm một log `phase: learning` có ID chống lặp. Giữ nguyên nội dung, ID, lịch ôn, mức thuần thục và các log cũ. Sai tích lũy theo kỹ năng; L0 không giả là một lần kiểm tra nhớ. Bước 5 mới chấm lỗi gần đúng/đồng âm; bước 6 mới nối lịch ôn khi tốt nghiệp, bước 7 mới thêm hạn mức.
- Android 2.2.0 bổ sung tốc độ TTS và cấp quyền tải đúng URL audio của từ vừa chọn. Bản 2.1 vẫn nhận giao diện tự cập nhật và nghe thường; nghe chậm native cần cài đè bản 2.2 một lần, giữ nguyên dữ liệu.

Kiểm tra tay: mở bộ Tiếng Anh → Học từ mới; đi qua L0/L1 bằng nút hoặc Enter/A–D; đến L2 bấm loa/gõ từ; kiểm tra sai hiện lại từ và ví dụ; tải lại trang khi đang xem đáp án để kiểm tra lưu tiếp; trên điện thoại kiểm tra nút ở sát thanh điều hướng hoặc bàn phím. Với GitHub đã kết nối, chờ báo đồng bộ xong rồi mở thiết bị thứ hai và tiếp tục nhóm.

`npm test` kiểm tra chu trình đủ các bước, lịch cũ không đổi, chặn gửi trùng, đọc lại JSON, hợp nhất buổi học giữa thiết bị, không lộ đáp án trong L2/L3 và các nhánh audio. Android instrumentation kiểm tra màn hình thực trong WebView, dock di động, phím chọn, gõ đáp án và tải lại giữ phản hồi bằng dữ liệu giả.


## Bước 5 — Chấm chính tả và từ đồng âm

Áp dụng cho bài gõ trong **Học từ mới L0–L3**, gồm lượt ôn xen kẽ và lượt chốt của nhóm. `vocabulary-grading.js` là hàm thuần, không gọi mạng và không sửa thẻ. `grading-feedback.js` dựng phản hồi bằng văn bản đã escape và dữ liệu so sánh ký tự. Màn hình ôn cũ vẫn chấm như trước; kết nối lịch ôn mới thuộc bước 6.

| Câu trả lời | Đánh giá tự động | Phản hồi |
| --- | --- | --- |
| Đúng sau chuẩn hóa hoa/thường, khoảng trắng, dấu nháy | Good; Hard nếu có gợi ý/nghe lại/nghe chậm | Đúng, giải thích khi có hỗ trợ |
| Biến thể Anh–Anh/Anh–Mỹ trong danh sách hoặc đáp án tương đương người dùng đã nhập | Good hoặc Hard theo hỗ trợ | Chấp nhận cách viết |
| Một ký tự thêm/bớt/thay ở một từ tiếng Anh dài ít nhất 5 chữ | Hard | Gần đúng; ghi lỗi chính tả, không tính là đúng hoàn toàn |
| Từ đồng âm trong bài nghe | Hard | Đúng âm nhưng cần phân biệt từ; ghi lỗi chính tả, không ghi lỗi nghe |
| Từ đồng âm khi đề cho nghĩa | Again | Khác nghĩa; quay lại bước học theo hàng đợi |
| Các lỗi khác | Again | Tô chỗ cần sửa, học lại |

Khoảng cách chính tả dùng Levenshtein: đổi chỗ hai chữ tính 2 lần sửa. Không bỏ qua dấu, không tự đoán từ viết tắt hay đổi nghĩa. Dung sai chỉ áp dụng cho từ đơn viết bằng a–z, không chấm thiếu cả từ trong cụm là lỗi nhỏ. L2 đã hiện gợi ý chữ nên trả lời đúng ở L2 vẫn ghi Hard; lượt gọi nhớ tự do không có hỗ trợ có thể đạt Good. Phần hoàn thành nhóm lưu Hard nếu lượt chốt còn lỗi nhẹ; chưa sửa `due` hay thuật toán ôn.

Các cặp chính tả và đồng âm là danh sách hữu hạn trong mã, chạy được offline. Không suy đoán bằng Soundex/IPA nhập tay, không coi mọi từ gần âm là đồng âm; khác biệt phụ thuộc giọng như `our/are`, `cot/caught` và từ nhiều cách đọc như `read` không tự ghép. Đối chiếu: [cách viết Anh–Mỹ — University of Hull](https://libguides.hull.ac.uk/grammar/englishnotamerican), [đồng âm — University of Hull](https://libguides.hull.ac.uk/grammar/homophones), [đồng âm — Open University](https://www.open.edu/openlearn/mod/oucontent/view.php?id=80927&section=3.4). Đây là danh sách hỗ trợ chấm, không thêm bộ thẻ hay kiến thức vào tài khoản.

Kết quả mới thêm `assessment` phiên bản 1 vào phản hồi/sự kiện và `vocabularyGrade` vào log mới; dữ liệu này đi cùng JSON và đồng bộ GitHub hiện có. Kết quả cũ thiếu các trường này vẫn đọc nguyên vẹn, không chấm lại quá khứ, không reset lịch ôn hay thuần thục. Nếu nhập phiên bản chấm không hợp lệ thì từ chối thay vì xóa dữ liệu. Chống gửi trùng và bản sao lưu bảo vệ vẫn được giữ.

Kiểm tra tay: trong Học từ mới, gõ `aple` cho `apple` → gần đúng và đánh dấu chữ thiếu; bài nghe `stationary`, gõ `stationery` → đúng âm/cần phân biệt; nếu đề cho nghĩa của `stationary` thì `stationery` phải là khác nghĩa. `colour` cho `color` được chấp nhận. Tải lại khi đang xem kết quả để thấy nguyên phản hồi, sau đó Enter chuyển câu. Không cần tự tạo lại các thẻ đang có để dùng bản cập nhật. App 2.1/2.2 nhận qua gói web tự cập nhật, bước này không cần APK mới.

Kiểm tra tự động: `node --test vocabulary-grading.test.mjs`, `npm test`, Android instrumentation (gõ thực qua form, màu phản hồi/chữ thiếu, câu đồng âm ở hai dạng đề, biến thể chính tả, nút dưới màn hình và lưu lại sau reload). Dữ liệu kiểm thử đều là dữ liệu giả, không đọc kho học riêng.


## Luyện tiếng Anh — nghe điền từ, ôn tổng hợp, từ sai cuối ngày

Mở **Hôm nay → Luyện tiếng Anh** hoặc vào thư mục **Tiếng Anh**. Bài nghe có thể chọn trong từng bộ thẻ. Bấm phát trước để hiện ô gõ. Thẻ có đường dẫn HTTPS trực tiếp tới file nghe sẽ dùng file đó, thẻ chưa có dùng giọng tiếng Anh trên thiết bị. Nghe chậm và nghe lại dùng chung hạn mức nghe. Dạng nghe chỉ nhận từ đã phát và biến thể chính tả của từ, vì một từ đồng nghĩa có thể khác âm.

Ôn tổng hợp lấy từ mọi bộ Tiếng Anh có mức nhớ từ 30% hoặc đã qua L1. Từ đã đủ điều kiện vẫn nằm trong lượt ôn khi mức nhớ giảm. Từ đến hạn được đưa lên trước, rồi sắp theo lần ôn xa nhất. Bài nghe và bài gõ theo nghĩa xen kẽ. Điểm hiển thị giảm theo thời gian từ khi quá hạn, với chu kỳ ôn 1/3/7/14/30 ngày tùy mức nhớ. Lượt luyện mới và lịch ôn tổng hợp được tính từ nhật ký; dữ liệu lịch ôn cũ vẫn được bảo toàn.

**Từ sai cuối ngày** đếm theo giờ Việt Nam, giữ cả từ sai chưa sửa của những ngày trước. Sai và gần đúng vẫn còn trong danh sách. Từ làm sai bài nghe cần gõ đúng trong một lượt nghe khác để xóa khỏi danh sách. Khi làm lại, từ chưa đúng quay về cuối lượt. Ghi chú cá nhân lưu ngay trên thẻ, vẫn xem được sau khi sửa đúng. Lượt học và ghi chú dùng chung cơ chế đồng bộ GitHub đang có.


## Bước 7 — Hạn mức từ mới Tiếng Anh

Trong **Cài đặt & sao lưu**, đặt **Giới hạn từ mới Tiếng Anh / ngày**. Mặc định 10, đặt 0 nếu chỉ muốn ôn. Bộ đếm ở **Luyện tiếng Anh** cập nhật theo ngày Việt Nam. Mở từ lần đầu ở L0 hoặc phát bài nghe của một từ chưa học dùng một suất. Cùng một từ trong nhiều bộ và việc tiếp tục từ đã mở không dùng thêm suất. Từ đến hạn được đưa lên trước khi mở nhóm mới, với ngưỡng tạm khóa từ mới khi số từ đến hạn vượt 3 lần hạn mức. Vẫn có thể ôn hoặc học tiếp nhóm đang dở.

Hạn mức và các lượt mở từ lưu cùng tiến độ trong bản sao và đồng bộ GitHub. Thiết bị ngoại tuyến tính theo dữ liệu gần nhất đã nhận. Khi hai thiết bị học ngoại tuyến đồng thời, tổng có thể vượt hạn mức sau khi đồng bộ; các lượt đã học vẫn được giữ. Trường cài đặt mới có thể vắng mặt trong bản sao cũ. Các thẻ, lịch ôn và điểm cũ không cần chuyển đổi.


## English Learning Center — Phase 1

**Luyện tiếng Anh → Kế hoạch và tiến độ** mở bảng điểm theo ngày, 7 ngày hoặc 30 ngày. Chỉ tính các bài đã chấm cho ba dạng từ vựng đang có. Mục thời gian dùng các lượt có ghi thời lượng. Bảng từ cần luyện lấy từ danh sách lỗi chưa sửa, kèm lối vào nhóm L0–L3 đang học.

**Kế hoạch hôm nay** chọn 1–120 phút dự kiến, khoảng một câu mỗi phút. Kế hoạch ưu tiên từ đến hạn, sau đó đến từ sai và ôn xen kẽ. Câu đã làm được ghi trong nhật ký bằng ID ổn định, mở lại sẽ tiếp tục phần còn lại. Từ mới dựa vào hạn mức đã có. Câu bỏ qua được ghi riêng và không tính là trả lời đúng. Nhật ký, kế hoạch và bản sao lưu giữ cùng dữ liệu hiện có. Hai thiết bị tạo kế hoạch ngoại tuyến có thể có hai kế hoạch cùng ngày, mỗi bản giữ lịch sử riêng và đều có đường dẫn mở lại.


## English Learning Center — Phase 2

Mở **Luyện tiếng Anh → Ngữ pháp**. Có 20 bài theo bốn nhóm với 41 câu sửa lỗi và viết lại. Mỗi bài trình bày quy tắc, cách dùng, ví dụ, điểm dễ nhầm và câu tự giải thích. Phản hồi hiển thị câu mẫu, lý do và ví dụ tương tự. Hệ thống chỉ đối chiếu với đáp án đã soạn và biến thể được chấp nhận.

Các lượt làm bài được lưu trong trường tùy chọn `grammarAttempts` phiên bản 1. Lịch riêng của mỗi câu được tính lại bằng SM-2 từ các lượt làm, đúng lần đầu hẹn sau một ngày, sai hẹn sau 10 phút. Câu đúng trước hạn là lượt luyện thêm và không kéo dài lịch. Xem lời giải hoặc mở bài học không tự ghi một lượt trả lời. GitHub ghép lượt làm theo ID. Trường mới đi cùng bản sao JSON, còn bản sao cũ vẫn mở bằng định dạng hiện tại.


## English Learning Center — Phase 3

Mở **Luyện tiếng Anh → Nghe hiểu** hoặc **Đọc hiểu**. 12 bài được soạn cho Nhớ, gồm câu nghe ngắn, hội thoại và bài đọc A1–C1, tổng cộng 34 câu hỏi. Bài nghe dùng giọng tiếng Anh của trình duyệt hoặc Android, hỗ trợ phát lại và tốc độ chậm. Khi chưa nộp, giao diện không hiển thị lời thoại, đáp án hay phần giải thích. Phải phát âm thanh và điền đủ câu trả lời trước khi nộp.

Bài đọc có từ vựng trong ngữ cảnh, đánh dấu đoạn cần đọc lại, ghi chú và phần tóm tắt tự soát. Chỉ các câu hỏi có đáp án đã soạn được chấm điểm. Tóm tắt của người học được lưu kèm tiêu chí đối chiếu và bài mẫu. Có thể lưu từ trong bài đọc vào bộ Tiếng Anh đang có sau khi nộp. Nhớ kiểm tra trùng trong bộ trước khi thêm.

Bản nháp lưu trên trình duyệt hoặc app đang dùng. Kết quả đã nộp nằm trong trường tùy chọn `comprehensionAttempts` phiên bản 1 và được ghép theo ID khi đồng bộ GitHub hoặc xuất sao lưu. Nội dung bài được đóng gói dùng ngoại tuyến. Việc nghe ngoại tuyến cần giọng tiếng Anh đã được thiết bị tải sẵn.
