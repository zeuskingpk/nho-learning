# Kho từ vựng và lộ trình ngữ pháp CEFR của Nhớ

## Dữ liệu

File dist/data/english/curriculum.json có version 1.

| Trường | Nội dung |
|---|---|
| words | Bảng mục từ khóa lemma-pos. Mỗi mục có id, headword, pos, cefr, tier, freqRank, topics, viMeaning, ipa, examples gồm en/vi, collocations, wordFamily, note, reviewed. |
| topics | Chủ đề gồm id, name, group. |
| packs | Gói học gồm id, level, title, words là danh sách ID của mục từ. |
| targets | Mục tiêu từ cốt lõi tích lũy theo cấp độ. |
| grammar | Danh mục theo thứ tự gợi ý. Bài đã soạn có explanationVi, formula, commonErrorsVi, questions, cloze, unitIds và reviewed. References ghi mã và cấp độ nguyên gốc. |
| unitGrammar | Nội dung ngữ pháp đang dùng trong các unit cũ. |
| placement | Câu hỏi nhận diện từ, cấp độ và đáp án từ thật hay chữ giả. |

Ví dụ, sister-noun là danh từ A1 thuộc chủ đề identity. Nghĩa là chị hoặc em gái, IPA /ˈsɪstə/, ví dụ “My sister is a student.” được dịch là “Chị mình là sinh viên.” Tệp JSON chứa tất cả trường của 20 từ và hai bài mẫu hoàn chỉnh.

Các unit version 2 dùng vocabularyRefs, grammarRef và curriculumGrammarRefs. Hàm migrateCurriculumUnit vẫn đọc unit v1. Trường unitWordId giữ ID mà câu hỏi và tiến độ cũ dùng. Mục chuyển từ unit có cờ legacy nếu chưa qua biên tập cho gói học. Khi CSV thiếu cặp từ và loại từ của mục cũ, cefr và freqRank để rỗng.

FreqRank là vị trí trong CSV, tính từ 1 và bỏ tiêu đề. Khi thêm C1/C2, vị trí của Octanove bắt đầu sau số dòng CEFR-J. Tier là lựa chọn biên tập của Nhớ. Phần nghĩa, ví dụ và bài tập mới đánh dấu reviewed là false.

Hai cách học tìm thẻ theo cùng cặp từ và loại từ. Thẻ chưa có loại từ chỉ được ghép khi nghĩa trùng. Nếu dữ liệu cũ vốn có nhiều bản, ứng dụng chọn bản có tiến độ cao hơn để tham chiếu và giữ các bản còn lại. Báo lỗi lưu riêng trên trình duyệt và xuất được từ Cài đặt.

## Nguồn và kiểm tra

- [CEFR-J Wordlist 1.5 và Grammar Profile 20180315](https://github.com/openlanguageprofiles/olp-en-cefrj), biên soạn bởi Tono Laboratory, Tokyo University of Foreign Studies. Điều khoản cho phép sử dụng với ghi công.
- [Octanove Vocabulary Profile C1/C2 v1.0](https://github.com/openlanguageprofiles/olp-en-cefrj/blob/master/octanove-vocabulary-profile-c1c2-1.0.csv) dùng để đối chiếu, giấy phép [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Gói mẫu có nội dung A1. Khi thêm gói C1/C2, giữ ghi công và giấy phép của dữ liệu phái sinh.
- Gói A1 giữ thứ tự CSV gốc. NGSL chưa được dùng.

Chạy npm test và python scripts/validate_curriculum.py. Để đối chiếu nguồn, truyền đường dẫn các CSV qua --vocabulary, --octanove, --grammar. Dùng --audit để ghi báo cáo Markdown. Chạy --help để xem cách dùng.

Lệnh có CSV kiểm tra loại từ, cấp độ, thứ tự và từ vượt cấp trong ví dụ mới. Kiểm tra tự động dùng mức thấp nhất tìm được cho mặt chữ hoặc dạng gốc hỗ trợ. Báo cáo ngữ pháp ghi rõ mục nào chưa có mã đối chiếu sát.

## Checklist trên web

- **Tiếng Anh → Kho từ vựng CEFR.** Kiểm tra gói A1 **Bản thân và gia đình** có đủ 20 từ, nghĩa, IPA, ví dụ và nút phát âm.
- **Bản đồ từ vựng.** Thêm một từ từ ô A1 của **Bản thân & gia đình** rồi về gói A1. Cùng một thẻ phải xuất hiện. Khi thẻ đạt 85%, ô và **Tiến độ học** tăng.
- **Học và ôn.** Thử mức 5/10/15 từ và ba chế độ ưu tiên. Xác nhận quy trình L0–L3. Nút ôn chỉ lấy từ đã học của gói.
- **Xếp trình độ.** Nộp đủ 40 mục để xem điểm A1–B2. Bài đo nhận diện mặt chữ và người học được tự chọn cấp độ.
- **Ngữ pháp.** Đạt từ 70% ở bài đầu và kiểm tra gợi ý học bài hai. Tạo thẻ điền chỗ trống hai lần để kiểm tra chống trùng. Xem ngày ôn và mở unit liên kết.
- **Báo lỗi.** Lưu thử báo lỗi, mở **Cài đặt & sao lưu → Nguồn dữ liệu & ghi công** và tải JSON.
- **Điện thoại.** Trên Chrome Android và Safari iPhone, cuộn ngang bản đồ, chọn ô, thử phát âm và nhập bài ở cả Thu sáng lẫn Thu đêm.
