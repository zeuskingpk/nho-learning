// Public study content only. Never put personal backups or progress here.
import {toeicVocabulary} from './toeic-vocabulary.js';

const baseCatalog = {
  "version": 4,
  "decks": [
    {
      "id": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "name": "Tiếng Anh mỗi ngày",
      "subject": "Từ vựng",
      "description": "Những từ nhỏ cho một khởi đầu mới."
    },
    {
      "id": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "name": "Triết học",
      "subject": "Triết học",
      "description": "Xây thói quen học chủ động, bền vững."
    },
    {
      "id": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "name": "Lập trình",
      "subject": "Lập trình",
      "description": "Kiến thức nền tảng, Linux, Python và SQL.",
      "englishSide": "off"
    },
    {
      "id": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "name": "A1 KMA · Chương 1 – Hàm số một biến",
      "subject": "Toán cao cấp A1 · Chương 1",
      "description": "Ôn giữa kỳ Toán cao cấp A1 – KMA. Gộp các chủ đề trong chương; giữ nguyên nội dung và lịch ôn từng thẻ.",
      "englishSide": "off"
    },
    {
      "id": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "name": "A1 KMA · Chương 2 – Phép tính vi phân",
      "subject": "Toán cao cấp A1 · Chương 2",
      "description": "Ôn giữa kỳ Toán cao cấp A1 – KMA. Gộp các chủ đề trong chương; giữ nguyên nội dung và lịch ôn từng thẻ.",
      "englishSide": "off"
    },
    {
      "id": "872982bc-cef8-4a1e-9759-706fe2851983",
      "name": "Công thức Toán",
      "subject": "Toán học",
      "description": "Hiểu bản chất, nhớ công thức."
    },
    {
      "id": "toeic-part-01",
      "name": "TOEIC · Phần 01 – Nhân sự và công việc",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "31 từ/cụm từ từ phần 1 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-02",
      "name": "TOEIC · Phần 02 – Danh từ và họ từ",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "28 từ/cụm từ từ phần 2 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-03",
      "name": "TOEIC · Phần 03 – Động từ trong công việc",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "24 từ/cụm từ từ phần 3 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-04",
      "name": "TOEIC · Phần 04 – Cụm từ với to V",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "30 từ/cụm từ từ phần 4 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-05",
      "name": "TOEIC · Phần 05 – Cụm từ với V-ing",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "32 từ/cụm từ từ phần 5 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-06",
      "name": "TOEIC · Phần 06 – Cấu trúc và từ chỉ lượng",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "25 từ/cụm từ từ phần 6 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-07",
      "name": "TOEIC · Phần 07 – Tính từ và giới từ",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "32 từ/cụm từ từ phần 7 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-08",
      "name": "TOEIC · Phần 08 – Trạng từ",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "24 từ/cụm từ từ phần 8 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-09",
      "name": "TOEIC · Phần 09 – Liên kết, vị trí và thời gian",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "35 từ/cụm từ từ phần 9 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-10",
      "name": "TOEIC · Phần 10 – Thời gian và quan hệ ý",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "29 từ/cụm từ từ phần 10 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-11",
      "name": "TOEIC · Phần 11 – Liên từ và công việc",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "22 từ/cụm từ từ phần 11 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-12",
      "name": "TOEIC · Phần 12 – Yêu cầu và mức độ cần thiết",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "28 từ/cụm từ từ phần 12 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-13",
      "name": "TOEIC · Phần 13 – Hành động trong tranh",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "36 từ/cụm từ từ phần 13 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-14",
      "name": "TOEIC · Phần 14 – Địa điểm và hoạt động",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "41 từ/cụm từ từ phần 14 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-15",
      "name": "TOEIC · Phần 15 – Vị trí và trạng thái đồ vật",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "25 từ/cụm từ từ phần 15 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-16",
      "name": "TOEIC · Phần 16 – Công việc và thao tác",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "27 từ/cụm từ từ phần 16 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-17",
      "name": "TOEIC · Phần 17 – Văn phòng và dịch vụ",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "35 từ/cụm từ từ phần 17 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "toeic-part-18",
      "name": "TOEIC · Phần 18 – Giao tiếp doanh nghiệp",
      "subject": "Tiếng Anh",
      "englishSide": "front",
      "description": "45 từ/cụm từ từ phần 18 của Toeic.pdf. Đã gộp mục trùng; ví dụ, phiên âm và trang nguồn nằm trong ghi chú. Sb = ai đó; Sth = điều/vật gì đó; V = động từ; N = danh từ."
    },
    {
      "id": "kma-a1-ch3-integrals",
      "name": "A1 KMA · Chương 3 – Tích phân",
      "subject": "Toán cao cấp A1 · Chương 3",
      "englishSide": "off",
      "description": "99 thẻ từ Cong_thuc_tich_phan_Chuong_3_KMA.pdf: nguyên hàm, đổi biến, từng phần, hữu tỉ, lượng giác, tích phân xác định và suy rộng. Toàn bộ nằm trong một chương; phân loại bằng nhãn. Không lặp các công thức đã có ở Chương 2."
    }
  ],
  "cards": [
    {
      "id": "a4897583-32c6-4ec9-9487-76c23d5ca4b1",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "resilient",
      "back": "Kiên cường; có khả năng phục hồi.",
      "note": "She is resilient in the face of challenges.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "3af7ee2c-e5a1-48b5-9952-95a126f9059c",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "curiosity",
      "back": "Sự tò mò, ham tìm hiểu.",
      "note": "Curiosity helps us learn.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "d7c9153f-f5ed-4c3b-a63e-d7f1335942f4",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "consistent",
      "back": "Nhất quán, đều đặn.",
      "note": "Consistent practice builds confidence.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "6ff61021-e24c-4b6c-8960-677890af3751",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Chủ động nhớ lại là gì?",
      "back": "Tự tìm câu trả lời từ trí nhớ trước khi xem lại tài liệu.",
      "note": "Hãy thử trả lời thành tiếng hoặc viết ra trước khi lật thẻ.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "8b374752-da4c-4aa0-ab59-923d16eb6592",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Vì sao cần ôn cách quãng?",
      "back": "Để quay lại kiến thức vào những thời điểm khác nhau và luyện khả năng nhớ lại.",
      "note": "",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "79776089-54b0-4ef6-9de1-24edb057221f",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Điền công thức nhân liên hợp: $\\sqrt A-\\sqrt B=\\ldots$",
      "back": "$\\displaystyle\\sqrt A-\\sqrt B=\\frac{A-B}{\\sqrt A+\\sqrt B}$. Điều kiện: $A,B\\ge0$ và $\\sqrt A+\\sqrt B\\ne0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.1 · Giới hạn dãy số",
      "acceptedEnglish": ""
    },
    {
      "id": "578b951a-7b67-41bd-8878-0ff86aba7737",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Với $a$ cố định, tính $\\displaystyle\\lim_{n\\to\\infty}\\sqrt n(\\sqrt{n+a}-\\sqrt n)$.",
      "back": "$\\displaystyle\\lim_{n\\to\\infty}\\sqrt n(\\sqrt{n+a}-\\sqrt n)=\\frac a2$. Điều kiện: $a\\in\\mathbb R$ cố định; $n$ đủ lớn để $n+a\\ge0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.1 · Giới hạn dãy số",
      "acceptedEnglish": ""
    },
    {
      "id": "72dfd7a4-f42f-4a52-9306-7fe2180cc137",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Điền: $\\displaystyle\\sum_{k=1}^{n}k^2=\\ldots$",
      "back": "$\\displaystyle\\sum_{k=1}^{n}k^2=\\frac{n(n+1)(2n+1)}6$, với $n\\in\\mathbb N$, $n\\ge1$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.1 · Giới hạn dãy số",
      "acceptedEnglish": ""
    },
    {
      "id": "7776b898-cbe2-432a-83a6-906d95634169",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Điền: $\\displaystyle\\sum_{k=1}^{n}k^3=\\ldots$",
      "back": "$\\displaystyle\\sum_{k=1}^{n}k^3=\\frac{n^2(n+1)^2}4$, với $n\\in\\mathbb N$, $n\\ge1$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.1 · Giới hạn dãy số",
      "acceptedEnglish": ""
    },
    {
      "id": "65211ac7-d78d-4588-808a-672c073bd8bd",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Rút gọn $\\sqrt{x^2}$ khi $x\\to-\\infty$.",
      "back": "$\\sqrt{x^2}=|x|=-x$ khi $x<0$; vì vậy dùng $-x$ khi $x\\to-\\infty$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "2b6ee0e1-8aa9-4227-9a40-da407de2bfb3",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Biến đổi $\\sin A-\\sin B$ thành tích.",
      "back": "$\\displaystyle\\sin A-\\sin B=2\\cos\\frac{A+B}{2}\\sin\\frac{A-B}{2}$, với $A,B\\in\\mathbb R$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "6042506a-b147-4a42-b863-d658af3301b7",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Biến đổi $\\cos A-\\cos B$ thành tích.",
      "back": "$\\displaystyle\\cos A-\\cos B=-2\\sin\\frac{A+B}{2}\\sin\\frac{A-B}{2}$, với $A,B\\in\\mathbb R$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "85201baf-4c5e-4d78-8e50-7b2fb898f0b3",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Đưa giới hạn lũy thừa $f^g$ về dạng mũ bằng công thức nào?",
      "back": "$\\displaystyle\\lim f^g=e^L$, trong đó $L=\\lim(g\\ln f)$. Điều kiện: $f>0$ gần điểm xét và $L$ tồn tại. Nếu $L=+\\infty$ thì giới hạn là $+\\infty$; nếu $L=-\\infty$ thì giới hạn là $0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "e567255a-32d4-4c0d-9596-19a8b1423bef",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Với dạng $1^\\infty$, khi nào có thể dùng $\\lim f^g=e^{\\lim g(f-1)}$?",
      "back": "Khi $f\\to1$, $f>0$ gần điểm xét và $L=\\lim g(f-1)$ hữu hạn: $\\displaystyle\\lim f^g=e^L$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "05062b80-da4d-4b7c-a66f-8567e17e9d2f",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Tính $\\displaystyle\\lim_{x\\to0}\\left(\\frac{\\cos ax}{\\cos bx}\\right)^{k/x^2}$.",
      "back": "$\\displaystyle e^{k(b^2-a^2)/2}$. Điều kiện: $a,b,k\\in\\mathbb R$ cố định; xét $x\\ne0$ đủ gần $0$ để cơ số dương.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.2 · Giới hạn hàm số",
      "acceptedEnglish": ""
    },
    {
      "id": "3b775436-cd43-422f-8b97-d45338ae1538",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Hai VCB $\\alpha,\\beta$ có $\\alpha/\\beta\\to0$: $\\alpha$ cấp cao hay thấp hơn $\\beta$?",
      "back": "$\\alpha$ là VCB cấp cao hơn $\\beta$; $\\alpha$ tiến về $0$ nhanh hơn $\\beta$. Điều kiện: cả hai là VCB và tỷ số xác định gần điểm xét.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "8d221bdb-2025-4ee7-bf23-bf008a5aa780",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Hai VCB $\\alpha,\\beta$ có $\\alpha/\\beta\\to\\pm\\infty$: $\\alpha$ cấp cao hay thấp hơn $\\beta$?",
      "back": "$\\alpha$ là VCB cấp thấp hơn $\\beta$; $\\alpha$ tiến về $0$ chậm hơn $\\beta$. Điều kiện: cả hai là VCB và tỷ số xác định gần điểm xét.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "db4ced41-1825-4324-837b-014eab01d6b1",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Hai VCL $\\alpha,\\beta$ có $\\alpha/\\beta\\to0$: $\\alpha$ cấp cao hay thấp hơn $\\beta$?",
      "back": "$\\alpha$ là VCL cấp thấp hơn $\\beta$; độ lớn tăng chậm hơn. Điều kiện: cả hai là VCL và tỷ số xác định gần điểm xét.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "f1283fa0-431a-4e8b-9b8e-193ed0a9e2e9",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Hai VCL $\\alpha,\\beta$ có $\\alpha/\\beta\\to\\pm\\infty$: $\\alpha$ cấp cao hay thấp hơn $\\beta$?",
      "back": "$\\alpha$ là VCL cấp cao hơn $\\beta$; độ lớn tăng nhanh hơn. Điều kiện: cả hai là VCL và tỷ số xác định gần điểm xét.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "9c67e37a-a863-49b0-988d-4f2c53625479",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Quy tắc ngắt bỏ vô cùng bé: giữ số hạng cấp nào?",
      "back": "Giữ số hạng VCB cấp thấp nhất (chiếm ưu thế), nếu các số hạng chính không triệt tiêu.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "4313d29d-e39d-4494-8f9e-5c709cecb6ed",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Quy tắc ngắt bỏ vô cùng lớn: giữ số hạng cấp nào?",
      "back": "Giữ số hạng VCL cấp cao nhất (chiếm ưu thế), nếu các số hạng chính không triệt tiêu.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "3d3d63f3-3691-477b-96d8-b5e5cec57555",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Khi $u\\to0$, $1-\\cos u$ tương đương với biểu thức nào?",
      "back": "$\\displaystyle1-\\cos u\\sim\\frac{u^2}{2}$ khi $u\\to0$.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "3447d04a-1e14-4fc4-9778-ecb0540e7960",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Khi $u\\to0$, $\\arcsin u$ tương đương với biểu thức nào?",
      "back": "$\\arcsin u\\sim u$ khi $u\\to0$.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "c3ad87fb-5d65-4071-a17d-0869b8e278ad",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Khi $u\\to0$, $\\arctan u$ tương đương với biểu thức nào?",
      "back": "$\\arctan u\\sim u$ khi $u\\to0$.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "5158f343-ed0e-4074-8909-bfd234006338",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Khi $u\\to0$, $(1+u)^a-1$ tương đương với biểu thức nào?",
      "back": "$(1+u)^a-1\\sim au$, với $a\\ne0$ cố định và $1+u>0$ gần điểm xét.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "c78cdaa5-95d8-4a52-b50e-c24aae98a650",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Khi $x\\to0$, $\\ln(\\cos ax)$ tương đương với biểu thức nào?",
      "back": "$\\displaystyle\\ln(\\cos ax)\\sim-\\frac{a^2x^2}{2}$, với $a\\ne0$ cố định; $x$ đủ gần $0$ để $\\cos ax>0$.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "516b7779-0902-44cc-b7c2-342ff2e06683",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Có được thay tùy tiện VCB tương đương trong tổng hoặc hiệu khi số hạng chính triệt tiêu không?",
      "back": "Không. Khi các số hạng chính triệt tiêu, thay riêng từng số hạng bằng VCB tương đương có thể làm sai kết quả; cần xử lý sự triệt tiêu trước.",
      "note": "Ưu tiên ôn kỹ: phân biệt VCB/VCL và cấp cao/cấp thấp.",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.3 · Vô cùng bé và vô cùng lớn, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "755295b1-f0f5-42ab-a42d-60a1ce4681b4",
      "deckId": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "front": "Điều kiện liên tục tại điểm $a$ tiếp cận được từ cả hai phía là gì?",
      "back": "$\\displaystyle\\lim_{x\\to a^-}f(x)=\\lim_{x\\to a^+}f(x)=f(a)$. Hai giới hạn một phía phải hữu hạn và $f(a)$ phải xác định.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 1, C1.4 · Hàm số liên tục",
      "acceptedEnglish": ""
    },
    {
      "id": "db0aeb81-5507-4934-a768-e5ea6d0bf26d",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(f(u(x)))'=\\ldots$",
      "back": "$(f(u(x)))'=f'(u(x))u'(x)$. Điều kiện: $u$ khả vi tại $x$, $f$ khả vi tại $u(x)$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "00c27883-0155-42d7-9b21-786bcdef6271",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\sqrt u)'=\\ldots$",
      "back": "$\\displaystyle(\\sqrt u)'=\\frac{u'}{2\\sqrt u}$. Điều kiện: $u$ khả vi, $u>0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "4323fe04-1dd5-4eba-80b7-0c311f69ce2d",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\cos u)'=\\ldots$",
      "back": "$(\\cos u)'=-u'\\sin u$. Điều kiện: $u$ khả vi.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "35760b28-6d5e-4d2a-9620-c98cb99c96d0",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\cot u)'=\\ldots$",
      "back": "$\\displaystyle(\\cot u)'=-\\frac{u'}{\\sin^2u}$. Điều kiện: $u$ khả vi, $\\sin u\\ne0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "19a6a013-4d28-4b39-bcf1-d007beff8635",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(a^u)'=\\ldots$",
      "back": "$(a^u)'=u'a^u\\ln a$. Điều kiện: $a>0$ cố định, $u$ khả vi.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "47a01104-adc1-4821-98e6-381bf1985507",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\arcsin u)'=\\ldots$",
      "back": "$\\displaystyle(\\arcsin u)'=\\frac{u'}{\\sqrt{1-u^2}}$. Điều kiện: $u$ khả vi, $|u|<1$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "b6a306fa-44a9-4732-a5df-3836c50882f9",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\arccos u)'=\\ldots$",
      "back": "$\\displaystyle(\\arccos u)'=-\\frac{u'}{\\sqrt{1-u^2}}$. Điều kiện: $u$ khả vi, $|u|<1$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "f52a0ca4-d306-45c2-aa40-4d31a8a3ad32",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\arctan u)'=\\ldots$",
      "back": "$\\displaystyle(\\arctan u)'=\\frac{u'}{1+u^2}$. Điều kiện: $u$ khả vi, nhận giá trị thực.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "c6ac1352-d8cf-47f8-978e-f9ac826e7ac8",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\operatorname{arccot}u)'=\\ldots$",
      "back": "$\\displaystyle(\\operatorname{arccot}u)'=-\\frac{u'}{1+u^2}$. Điều kiện: $u$ khả vi, với quy ước $\\operatorname{arccot}u\\in(0,\\pi)$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.1 · Đạo hàm hàm hợp",
      "acceptedEnglish": ""
    },
    {
      "id": "2bd02497-2d05-4294-b3c9-803efe40f50e",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(uv)'=\\ldots$",
      "back": "$(uv)'=u'v+uv'$. Điều kiện: $u,v$ khả vi tại điểm xét.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "ebe6d0be-5b87-417a-8f68-d90e8801d8f6",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(u/v)'=\\ldots$",
      "back": "$\\displaystyle\\left(\\frac uv\\right)'=\\frac{u'v-uv'}{v^2}$. Điều kiện: $u,v$ khả vi và $v\\ne0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "17b664aa-0d6e-4559-870c-ff8b52dd860a",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Quan hệ giữa có đạo hàm hữu hạn và liên tục tại một điểm là gì?",
      "back": "Có đạo hàm hữu hạn tại một điểm thì liên tục tại điểm đó. Chiều ngược lại không luôn đúng.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "5b33501b-cef7-429e-a206-9008b0729d4a",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Với $y=f(x)$, đạo hàm của hàm ngược $f^{-1}$ bằng gì?",
      "back": "$\\displaystyle(f^{-1})'(y)=\\frac1{f'(x)}$. Điều kiện: $f$ có hàm ngược trên lân cận đang xét, khả vi liên tục gần $x$ và $f'(x)\\ne0$ (điều kiện đủ).",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "9f6253d0-8726-4a43-9da8-bcb16f119498",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Với $x=x(t),y=y(t)$, tính $y'_x$.",
      "back": "$\\displaystyle y'_x=\\frac{y'_t}{x'_t}$. Điều kiện: $x(t),y(t)$ khả vi, $x'_t\\ne0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "240b1052-f9bc-4448-b819-4edb16a1088f",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Với $F(x,y)=0$ xác định hàm ẩn $y=y(x)$, tính $y'$.",
      "back": "$\\displaystyle y'=-\\frac{F_x}{F_y}$. Điều kiện đủ: $F$ có các đạo hàm riêng liên tục gần điểm xét, $F(x,y)=0$, $F_y\\ne0$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.2 · Quy tắc và các dạng đạo hàm",
      "acceptedEnglish": ""
    },
    {
      "id": "db939489-0f5b-44ed-85f7-0b6c50091bd2",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(e^{ax})^{(n)}=\\ldots$",
      "back": "$(e^{ax})^{(n)}=a^ne^{ax}$, với $a$ cố định, $n\\ge1$ nguyên.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "7156c2c6-a165-48db-9ae8-77e501f0d0b8",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\ln|x|)^{(n)}=\\ldots$",
      "back": "$\\displaystyle(\\ln|x|)^{(n)}=\\frac{(-1)^{n-1}(n-1)!}{x^n}$. Điều kiện: $x\\ne0$, $n\\ge1$ nguyên.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "e68006b7-56da-491c-87b3-5fcaac5679d3",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $\\displaystyle\\left(\\frac1{x-a}\\right)^{(n)}=\\ldots$",
      "back": "$\\displaystyle\\left(\\frac1{x-a}\\right)^{(n)}=\\frac{(-1)^nn!}{(x-a)^{n+1}}$. Điều kiện: $a$ cố định, $x\\ne a$, $n\\ge1$ nguyên.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "2334a72c-af78-4910-a31c-88cf09d0707b",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\sin ax)^{(n)}=\\ldots$",
      "back": "$\\displaystyle(\\sin ax)^{(n)}=a^n\\sin\\left(ax+\\frac{n\\pi}{2}\\right)$, với $a$ cố định, $n\\ge1$ nguyên.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "c03d8488-8989-4dc5-af4a-5e713d5f0193",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Điền: $(\\cos ax)^{(n)}=\\ldots$",
      "back": "$\\displaystyle(\\cos ax)^{(n)}=a^n\\cos\\left(ax+\\frac{n\\pi}{2}\\right)$, với $a$ cố định, $n\\ge1$ nguyên.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "bb1f1409-21ee-4193-95e6-0ac7965efed1",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Viết công thức Leibniz tính $(uv)^{(n)}$.",
      "back": "$\\displaystyle(uv)^{(n)}=\\sum_{k=0}^n\\binom nk u^{(k)}v^{(n-k)}$. Điều kiện: $u,v$ có đạo hàm đến cấp $n$; $u^{(0)}=u$, $v^{(0)}=v$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "3ddd8b2c-6773-4f18-a85f-7702aafbb600",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $(uv)''$.",
      "back": "$(uv)''=u''v+2u'v'+uv''$. Điều kiện: $u,v$ có đạo hàm đến cấp hai.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "41615711-6b54-48a0-8255-979e8e15971c",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $(uv)'''$.",
      "back": "$(uv)'''=u'''v+3u''v'+3u'v''+uv'''$. Điều kiện: $u,v$ có đạo hàm đến cấp ba.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.3 · Đạo hàm cấp cao",
      "acceptedEnglish": ""
    },
    {
      "id": "3e86897a-db2d-4568-82a7-8edff8d630f4",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Tách $\\displaystyle\\frac1{(x-a)(x-b)}$ thành hiệu hai phân thức đơn.",
      "back": "$\\displaystyle\\frac1{(x-a)(x-b)}=\\frac1{b-a}\\left(\\frac1{x-b}-\\frac1{x-a}\\right)$. Điều kiện: $a\\ne b$, $x\\ne a,b$. Chú ý thứ tự $b-a$ đi cùng $1/(x-b)-1/(x-a)$.",
      "note": "Ưu tiên ôn kỹ: tách phân thức, chú ý dấu.",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.4 · Biến đổi đại số và lượng giác, ưu tiên",
      "acceptedEnglish": ""
    },
    {
      "id": "f01e525b-531e-44f9-9832-1ca1e1a95991",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Hạ bậc $\\sin^2x$.",
      "back": "$\\displaystyle\\sin^2x=\\frac{1-\\cos2x}{2}$, với $x\\in\\mathbb R$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.4 · Biến đổi đại số và lượng giác",
      "acceptedEnglish": ""
    },
    {
      "id": "e235e619-54c2-4418-8748-19a5bb788079",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Hạ bậc $\\cos^2x$.",
      "back": "$\\displaystyle\\cos^2x=\\frac{1+\\cos2x}{2}$, với $x\\in\\mathbb R$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.4 · Biến đổi đại số và lượng giác",
      "acceptedEnglish": ""
    },
    {
      "id": "40ab01a5-84d3-4e4b-88f1-42b449258e30",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Biểu diễn $\\sin^4x+\\cos^4x$ theo $\\cos4x$.",
      "back": "$\\displaystyle\\sin^4x+\\cos^4x=\\frac34+\\frac14\\cos4x$, với $x\\in\\mathbb R$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.4 · Biến đổi đại số và lượng giác",
      "acceptedEnglish": ""
    },
    {
      "id": "d5c81319-2b08-45a0-9b9c-f71521d310f0",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Vi phân cấp một $dy$ của $y=y(x)$ được tính thế nào?",
      "back": "$dy=y'dx$. Điều kiện: $y$ khả vi tại điểm xét.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.5 · Vi phân",
      "acceptedEnglish": ""
    },
    {
      "id": "85c8bfa2-5641-443e-9c41-d65d865d61d7",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khi $x$ là biến độc lập, công thức vi phân cấp $n$ của $y$ là gì?",
      "back": "$d^ny=y^{(n)}(dx)^n$. Điều kiện: $x$ là biến độc lập, $y$ có đạo hàm đến cấp $n$.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.5 · Vi phân",
      "acceptedEnglish": ""
    },
    {
      "id": "00f302db-8ce4-400f-bd1c-245553357dc4",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Có thể đồng nhất $d^2y$ với $(dy)^2$ không?",
      "back": "Không. Nói chung $d^2y\\ne(dy)^2$: $d^2y$ là vi phân cấp hai, còn $(dy)^2$ là bình phương vi phân cấp một.",
      "note": "",
      "tags": "KMA, A1, giữa kỳ, chương 2, C2.5 · Vi phân",
      "acceptedEnglish": ""
    },
    {
      "id": "aad14570-8569-421f-b2e2-b3a8c0bdbd7b",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Công thức nghiệm của phương trình $ax^2+bx+c=0$?",
      "back": "$x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$",
      "note": "Với a ≠ 0. Có nghiệm thực khi Δ = b² − 4ac ≥ 0.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "c2f419ce-92c0-4227-8079-620efe5c22ea",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Đạo hàm của $x^n$?",
      "back": "$\\frac{d}{dx}x^n=nx^{n-1}$",
      "note": "Với n là số nguyên dương.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b0688a56fae3ddb4",
      "deckId": "toeic-part-01",
      "front": "employ",
      "back": "tuyển dụng",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪmˈplɔɪ/\nVí dụ: The company employs 50 workers. — Công ty tuyển dụng 50 công nhân.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2fdc0177057d3a5c",
      "deckId": "toeic-part-01",
      "front": "employee",
      "back": "nhân viên",
      "note": "Từ loại / cấu trúc: n\nIPA: /ɪmˌplɔɪˈiː/\nVí dụ: She is a new employee. — Cô ấy là một nhân viên mới.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-42aef2f386567bd5",
      "deckId": "toeic-part-01",
      "front": "applicant",
      "back": "ứng viên tuyển dụng/ người nộp đơn",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈæplɪkənt/\nVí dụ: We have many applicants. — Chúng tôi có nhiều ứng viên tuyển dụng.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-73c1e75b9ff99a57",
      "deckId": "toeic-part-01",
      "front": "apply (for)",
      "back": "nộp đơn",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈplaɪ/\nVí dụ: He applied for the job. — Anh ấy đã nộp đơn cho công việc đó.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1f8391309eced6b3",
      "deckId": "toeic-part-01",
      "front": "interviewer",
      "back": "người phỏng vấn",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈɪntərˌvjuːər/\nVí dụ: The interviewer asked questions. — Người phỏng vấn đã đặt câu hỏi.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1b6776b0315b8318",
      "deckId": "toeic-part-01",
      "front": "interviewee",
      "back": "người được phỏng vấn",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌɪntərvjuːˈiː/\nVí dụ: The interviewee was nervous. — Người được phỏng vấn đã rất lo lắng.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-02540942346fdfbf",
      "deckId": "toeic-part-01",
      "front": "interview",
      "back": "buổi phỏng vấn",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈɪntərvjuː/\nVí dụ: I have an interview today. — Tôi có một buổi phỏng vấn hôm nay.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0834c2d60725ac59",
      "deckId": "toeic-part-01",
      "front": "supervisor",
      "back": "người giám sát",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈsuːpərvaɪzər/\nVí dụ: The supervisor checked the work. — Người giám sát đã kiểm tra công việc.\nNguồn: Toeic.pdf · Phần 01 · trang 1\nCũng xuất hiện: Toeic.pdf · Phần 11 · trang 65\nNghĩa/cách dùng bổ sung trong tài liệu: giám sát viên",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b5ba526190b93c32",
      "deckId": "toeic-part-01",
      "front": "supervision",
      "back": "sự giám sát",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌsuːpərˈvɪʒən/\nVí dụ: The work needs supervision. — Công việc cần sự giám sát.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ef7d74898c22a4bf",
      "deckId": "toeic-part-01",
      "front": "director",
      "back": "giám đốc",
      "note": "Từ loại / cấu trúc: n\nIPA: /dəˈrektər/\nVí dụ: The director approved the plan. — Giám đốc đã phê duyệt kế hoạch.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-482a37dd98d93745",
      "deckId": "toeic-part-01",
      "front": "representative",
      "back": "người đại diện",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌreprɪˈzentətɪv/\nVí dụ: He is a sales representative. — Anh ấy là một nhân viên đại diện bán hàng.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cd340d1a5c4151de",
      "deckId": "toeic-part-01",
      "front": "professional",
      "back": "chuyên gia / chuyên nghiệp",
      "note": "Từ loại / cấu trúc: n/ adj\nIPA: /prəˈfeʃənl/\nVí dụ: She is a professional teacher. — Cô ấy là một giáo viên chuyên nghiệp.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-17c1532ca6cff8f6",
      "deckId": "toeic-part-01",
      "front": "professor",
      "back": "giáo sư",
      "note": "Từ loại / cấu trúc: n\nIPA: /prəˈfesər/\nVí dụ: The professor gave a lecture. — Giáo sư đã giảng một bài học.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-89b7505ad79ad489",
      "deckId": "toeic-part-01",
      "front": "career",
      "back": "sự nghiệp",
      "note": "Từ loại / cấu trúc: n\nIPA: /kəˈrɪr/\nVí dụ: She has a good career. — Cô ấy có một sự nghiệp tốt.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1c09f5a7f47df2ee",
      "deckId": "toeic-part-01",
      "front": "equipment",
      "back": "thiết bị",
      "note": "Từ loại / cấu trúc: n\nIPA: /ɪˈkwɪpmənt/\nVí dụ: The lab has new equipment. — Phòng thí nghiệm có thiết bị mới.\nNguồn: Toeic.pdf · Phần 01 · trang 1",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0a5a9bb73d93fca8",
      "deckId": "toeic-part-01",
      "front": "furniture",
      "back": "đồ nội thất",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈfɜːrnɪtʃər/\nVí dụ: The office furniture is new. — Nội thất văn phòng là mới.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-06c8aaa93d80a768",
      "deckId": "toeic-part-01",
      "front": "factory",
      "back": "nhà máy",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈfæktri/\nVí dụ: He works in a factory. — Anh ấy làm việc trong một nhà máy.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9deb65b8788f41ff",
      "deckId": "toeic-part-01",
      "front": "approval",
      "back": "sự phê duyệt",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈpruːvəl/\nVí dụ: The plan got approval. — Kế hoạch đã được phê duyệt.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fd793986cd6d4596",
      "deckId": "toeic-part-01",
      "front": "rejection",
      "back": "sự bác bỏ/ từ chối",
      "note": "Từ loại / cấu trúc: n\nIPA: /rɪˈdʒekʃən/\nVí dụ: The proposal has got rejection. — Bản đề xuất đã bị bác bỏ/ từ chối.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-aee408847d35e44e",
      "deckId": "toeic-part-01",
      "front": "success",
      "back": "sự thành công",
      "note": "Từ loại / cấu trúc: n\nIPA: /səkˈses/\nVí dụ: The project was a success. — Dự án đã thành công.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ba66450affc4547b",
      "deckId": "toeic-part-01",
      "front": "incentive",
      "back": "sự khích lệ",
      "note": "Từ loại / cấu trúc: n\nIPA: /ɪnˈsentɪv/\nVí dụ: The bonus is an incentive. — Khoản thưởng là một sự khích lệ.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-063fe4bf363353a7",
      "deckId": "toeic-part-01",
      "front": "initiative",
      "back": "sáng kiến",
      "note": "Từ loại / cấu trúc: n\nIPA: /ɪˈnɪʃətɪv/\nVí dụ: She got an initiative at work. — Cô ấy đã có sáng kiến trong công việc.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-650ffa82126b74c5",
      "deckId": "toeic-part-01",
      "front": "suggestion",
      "back": "gợi ý",
      "note": "Từ loại / cấu trúc: n\nIPA: /səˈdʒestʃən/\nVí dụ: He made a suggestion. — Anh ấy đã đưa ra một gợi ý.\nNguồn: Toeic.pdf · Phần 01 · trang 2\nCũng xuất hiện: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-02c97447687b4871",
      "deckId": "toeic-part-01",
      "front": "advice",
      "back": "lời khuyên",
      "note": "Từ loại / cấu trúc: n\nIPA: /ədˈvaɪs/\nVí dụ: She gave me good advice. — Cô ấy đã cho tôi lời khuyên hữu ích.\nNguồn: Toeic.pdf · Phần 01 · trang 2\nCũng xuất hiện: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-81b6b2c874b78764",
      "deckId": "toeic-part-01",
      "front": "potential",
      "back": "tiềm năng",
      "note": "Từ loại / cấu trúc: n/adj\nIPA: /pəˈtenʃəl/\nVí dụ: This idea has potential. — Ý tưởng này có tiềm năng.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2ba137ba3df58ba7",
      "deckId": "toeic-part-01",
      "front": "arrival",
      "back": "sự đến",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈraɪvəl/\nVí dụ: The arrival time is 9 a.m. — Thời gian đến là 9 giờ sáng.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a70712f49d7d1d9c",
      "deckId": "toeic-part-01",
      "front": "departure",
      "back": "sự khởi hành",
      "note": "Từ loại / cấu trúc: n\nIPA: /dɪˈpɑːrtʃər/\nVí dụ: The departure is delayed. — Chuyến khởi hành bị hoãn.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-24ae699617fa4c0e",
      "deckId": "toeic-part-01",
      "front": "takeoff",
      "back": "sự cất cánh",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈteɪkɔːf/\nVí dụ: The plane took off on time. — Máy bay đã cất cánh đúng giờ.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1d6f21ea90c6de24",
      "deckId": "toeic-part-01",
      "front": "baggage",
      "back": "hành lý",
      "note": "Cách diễn đạt trong tài liệu: baggage / luggage\nTừ loại / cấu trúc: n\nIPA: /ˈbæɡɪdʒ/ /ˈlʌɡɪdʒ/\nVí dụ: Please check your luggage. — Vui lòng kiểm tra hành lý của bạn.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": "luggage"
    },
    {
      "id": "toeic-a0561fd649cdb6ba",
      "deckId": "toeic-part-01",
      "front": "access",
      "back": "sự tiếp cận / truy cập",
      "note": "Từ loại / cấu trúc: n/v\nIPA: /ˈæk.ses/\nVí dụ: Students have access to the system. — Sinh viên có quyền truy cập vào hệ thống.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-885deb16ec204f03",
      "deckId": "toeic-part-01",
      "front": "merchandise",
      "back": "hàng hóa",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈmɜːrtʃəndaɪs/\nVí dụ: The store sells merchandise. — Cửa hàng bán hàng hóa.\nNguồn: Toeic.pdf · Phần 01 · trang 2",
      "tags": "TOEIC, Phần 01",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-86ae35d58a6aa3b5",
      "deckId": "toeic-part-02",
      "front": "decision",
      "back": "sự quyết định",
      "note": "Từ loại / cấu trúc: n\nIPA: /dɪˈsɪʒən/\nVí dụ: He made a decision. — Anh ấy đã đưa ra một quyết định.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5589aa5863c2d856",
      "deckId": "toeic-part-02",
      "front": "decide",
      "back": "quyết định",
      "note": "Từ loại / cấu trúc: v\nIPA: /dɪˈsaɪd/\nVí dụ: She decided quickly. — Cô ấy quyết định nhanh chóng.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-875b9380866e9d56",
      "deckId": "toeic-part-02",
      "front": "development",
      "back": "sự phát triển",
      "note": "Từ loại / cấu trúc: n\nIPA: /dɪˈveləpmənt/\nVí dụ: The project shows development. — Dự án cho thấy sự phát triển.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-947726dd63187532",
      "deckId": "toeic-part-02",
      "front": "develop",
      "back": "phát triển",
      "note": "Từ loại / cấu trúc: v\nIPA: /dɪˈveləp/\nVí dụ: The company develops softwares. — Công ty phát triển phần mềm.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4c4ed1afbfdaa1e4",
      "deckId": "toeic-part-02",
      "front": "definition",
      "back": "định nghĩa",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌdefɪˈnɪʃən/\nVí dụ: The teacher gave a definition. — Giáo viên đã đưa ra định nghĩa.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0b22f40bb71c86c9",
      "deckId": "toeic-part-02",
      "front": "employment",
      "back": "việc làm ( = job) / tuyển dụng ( = recruitment)",
      "note": "Từ loại / cấu trúc: n\nIPA: /ɪmˈplɔɪmənt/\nVí dụ: The company offers stable employment. — Công ty cung cấp việc làm ổn định.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3cdc6d6e23e0f947",
      "deckId": "toeic-part-02",
      "front": "recruitment",
      "back": "sự tuyển dụng",
      "note": "Từ loại / cấu trúc: n\nIPA: /rɪˈkruːtmənt/\nVí dụ: The company started recruitment. — Công ty bắt đầu tuyển dụng.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c0cde073e7e5fc1c",
      "deckId": "toeic-part-02",
      "front": "participant",
      "back": "người tham gia",
      "note": "Từ loại / cấu trúc: n\nIPA: /pɑːrˈtɪsɪpənt/\nVí dụ: Each participant signed in. — Mỗi người tham gia đã ký tên.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3ea38fc3209511ad",
      "deckId": "toeic-part-02",
      "front": "participation",
      "back": "sự tham gia",
      "note": "Từ loại / cấu trúc: n\nIPA: /pɑːrˌtɪsɪˈpeɪʃən/\nVí dụ: Participation is required. — Sự tham gia là bắt buộc.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5a3bcbcef5b4e4d0",
      "deckId": "toeic-part-02",
      "front": "attendance",
      "back": "sự có mặt/ tham dự",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈtendəns/\nVí dụ: Attendance is important. — Sự có mặt tham dự là rất quan trọng.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1f62becb1363bc86",
      "deckId": "toeic-part-02",
      "front": "subscriber",
      "back": "người đăng ký (mua báo/ tin tức)",
      "note": "Từ loại / cấu trúc: n\nIPA: /səbˈskraɪbər/\nVí dụ: He is a subscriber. — Anh ấy là người đăng ký.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f40fd562f6307872",
      "deckId": "toeic-part-02",
      "front": "subscribe",
      "back": "đăng ký (mua báo/ tin tức)",
      "note": "Từ loại / cấu trúc: v\nIPA: /səbˈskraɪb/\nVí dụ: Please subscribe to the channel. — Vui lòng đăng ký kênh.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ecd1378bc9dc1300",
      "deckId": "toeic-part-02",
      "front": "proposal",
      "back": "sự / bản đề xuất",
      "note": "Từ loại / cấu trúc: n\nIPA: /prəˈpoʊzəl/\nVí dụ: She submitted a proposal. — Cô ấy đã nộp một đề xuất.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-12df7f0ee89f9d7f",
      "deckId": "toeic-part-02",
      "front": "propose",
      "back": "đề xuất",
      "note": "Từ loại / cấu trúc: v\nIPA: /prəˈpoʊz/\nVí dụ: He proposed a new idea. — Anh ấy đề xuất một ý tưởng mới.\nNguồn: Toeic.pdf · Phần 02 · trang 7\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72\nNghĩa/cách dùng bổ sung trong tài liệu: đề xuất việc gì",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bac8ab1286b879dc",
      "deckId": "toeic-part-02",
      "front": "advise",
      "back": "khuyên",
      "note": "Từ loại / cấu trúc: v\nIPA: /ədˈvaɪz/\nVí dụ: I advise you to wait. — Tôi khuyên bạn nên chờ.\nNguồn: Toeic.pdf · Phần 02 · trang 7\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72\nNghĩa/cách dùng bổ sung trong tài liệu: khuyên ai làm gì",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-46a81739c6ee7c1d",
      "deckId": "toeic-part-02",
      "front": "agreement",
      "back": "sự đồng ý",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈɡriːmənt/\nVí dụ: They reached an agreement. — Họ đã đạt được sự đồng ý.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-424fb0794608103b",
      "deckId": "toeic-part-02",
      "front": "refusal",
      "back": "sự từ chối",
      "note": "Từ loại / cấu trúc: n\nIPA: /rɪˈfjuːzəl/\nVí dụ: He sent a refusal letter. — Anh ấy gửi thư từ chối.\nNguồn: Toeic.pdf · Phần 02 · trang 7",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c4773daf2e6a2e27",
      "deckId": "toeic-part-02",
      "front": "possible",
      "back": "có thể/ khả thi",
      "note": "Từ loại / cấu trúc: adj\nIPA: /ˈpɑːsəbl/\nVí dụ: It is possible to finish. — Có thể hoàn thành.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b5a0aa306476543f",
      "deckId": "toeic-part-02",
      "front": "possibility",
      "back": "khả năng",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌpɑːsəˈbɪləti/\nVí dụ: There is a possibility of rain. — Có khả năng trời mưa.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bcffaab67df49e37",
      "deckId": "toeic-part-02",
      "front": "ability",
      "back": "năng lực",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈbɪləti/\nVí dụ: She has great ability. — Cô ấy có năng lực tốt.\nNguồn: Toeic.pdf · Phần 02 · trang 8\nCũng xuất hiện: Toeic.pdf · Phần 11 · trang 65\nNghĩa/cách dùng bổ sung trong tài liệu: khả năng / năng lực",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": "capability"
    },
    {
      "id": "toeic-38a5be91af79d7e5",
      "deckId": "toeic-part-02",
      "front": "capability",
      "back": "khả năng (hoạt động)",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌkeɪpəˈbɪləti/\nVí dụ: The system has high capability. — Hệ thống có khả năng hoạt động tốt.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f44e85c4b8ea2add",
      "deckId": "toeic-part-02",
      "front": "analysis",
      "back": "sự phân tích",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈnæləsɪs/\nVí dụ: The report includes analysis. — Báo cáo bao gồm phân tích.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-09cbad3beca70ddb",
      "deckId": "toeic-part-02",
      "front": "analyze",
      "back": "phân tích",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈænəlaɪz/\nVí dụ: We analyze the data. — Chúng tôi phân tích dữ liệu.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-29d8c99ec25b2710",
      "deckId": "toeic-part-02",
      "front": "accountant",
      "back": "kế toán viên",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈkaʊntənt/\nVí dụ: The accountant checks reports. — Kế toán kiểm tra báo cáo.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2a31aefa266db9cc",
      "deckId": "toeic-part-02",
      "front": "accounting",
      "back": "kế toán",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈkaʊntɪŋ/\nVí dụ: He studies accounting. — Anh ấy học ngành kế toán.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dea7111a8406e27c",
      "deckId": "toeic-part-02",
      "front": "information",
      "back": "thông tin",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌɪnfərˈmeɪʃən/\nVí dụ: Please provide information. — Vui lòng cung cấp thông tin.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-36bde66f289a3568",
      "deckId": "toeic-part-02",
      "front": "manual",
      "back": "sách hướng dẫn sử dụng",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈmænjuəl/\nVí dụ: Read the manual carefully. — Hãy đọc kỹ hướng dẫn sử dụng.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7cb194d9414fdb99",
      "deckId": "toeic-part-02",
      "front": "machinery",
      "back": "máy móc",
      "note": "Từ loại / cấu trúc: n\nIPA: /məˈʃiːnəri/\nVí dụ: The factory uses new machinery. — Nhà máy sử dụng máy móc mới.\nNguồn: Toeic.pdf · Phần 02 · trang 8",
      "tags": "TOEIC, Phần 02",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-96bbf0a693cfe1e6",
      "deckId": "toeic-part-03",
      "front": "agree with Sb about Sth",
      "back": "đồng ý với ai về điều gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈɡriː wɪð /\nVí dụ: I agree with the manager about the proposal. — Tôi đồng ý với người quản lý/ trưởng phòng về đề xuất.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4febf95cbcba7bbf",
      "deckId": "toeic-part-03",
      "front": "approve of Sth",
      "back": "tán thành / có ý kiến tốt về điều gì",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nTừ loại / cấu trúc: v\nIPA: /əˈpruːv/\nVí dụ: The director approved of the proposal. — Giám đốc phê duyệt/ tán thành đề xuất.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9ec22b447d3b9355",
      "deckId": "toeic-part-03",
      "front": "propose Sth",
      "back": "đề xuất",
      "note": "Từ loại / cấu trúc: v\nIPA: /prəˈpoʊz/\nVí dụ: She proposed a new development plan. — Cô ấy đề xuất một kế hoạch phát triển mới.\nNguồn: Toeic.pdf · Phần 03 · trang 13\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 71\nNghĩa/cách dùng bổ sung trong tài liệu: đề xuất việc gì",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2e73239bfe226b49",
      "deckId": "toeic-part-03",
      "front": "decide to do Sth",
      "back": "quyết định làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /dɪˈsaɪd/\nVí dụ: He decided to invest in the project. — Anh ấy quyết định đầu tư vào dự án.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f0db1962c0a732e7",
      "deckId": "toeic-part-03",
      "front": "expect Sb to do Sth",
      "back": "mong đợi ai làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪkˈspekt/\nVí dụ: The company expects employees to participate. — Công ty mong đợi nhân viên tham gia.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-acd031d8d5d3d69d",
      "deckId": "toeic-part-03",
      "front": "refuse Sth",
      "back": "từ chối điều gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /rɪˈfjuːz/\nVí dụ: He refused the job offer after the interview. — Anh ấy từ chối lời đề nghị làm việc sau buổi phỏng vấn.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-790c2e4995155e9e",
      "deckId": "toeic-part-03",
      "front": "clarify Sth",
      "back": "làm rõ",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈklærəfaɪ/\nVí dụ: The manager clarified the information. — Người quản lý/ trưởng phòng đã làm rõ thông tin.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f97ec66bfbfd0d13",
      "deckId": "toeic-part-03",
      "front": "participate in Sth",
      "back": "tham gia",
      "note": "Từ loại / cấu trúc: v\nIPA: /pɑːrˈtɪsɪpeɪt in/\nVí dụ: Many employees participate in the meeting. — Nhiều nhân viên tham gia cuộc họp.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6373c0cd4d15492c",
      "deckId": "toeic-part-03",
      "front": "perform a task",
      "back": "thực hiện nhiệm vụ ( = carry out a task)",
      "note": "Từ loại / cấu trúc: v\nIPA: /pərˈfɔːrm ə tæsk/ /\nVí dụ: She performed the task successfully. — Cô ấy hoàn thành nhiệm vụ thành công.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1e01056b786b0e7d",
      "deckId": "toeic-part-03",
      "front": "conduct a survey",
      "back": "tiến hành khảo sát",
      "note": "Từ loại / cấu trúc: v\nIPA: /kənˈdʌkt ə ˈsɜːr.veɪ/\nVí dụ: The company conducted a survey on customer satisfaction. — Công ty đã tiến hành khảo sát về sự hài lòng của khách hàng.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d4d593b929a52f0f",
      "deckId": "toeic-part-03",
      "front": "inspect Sth",
      "back": "kiểm tra/ thanh tra",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈspekt/\nVí dụ: The supervisor inspected the equipment. — Người giám sát đã kiểm tra thiết bị.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c42bc8d1c1d3564d",
      "deckId": "toeic-part-03",
      "front": "advertise Sth",
      "back": "quảng cáo",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈædvərtaɪz/\nVí dụ: The company advertises new products online. — Công ty quảng cáo sản phẩm mới trên mạng.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9e703c5a7c84ff9b",
      "deckId": "toeic-part-03",
      "front": "get promoted",
      "back": "được thăng chức ( = be promoted)",
      "note": "Từ loại / cấu trúc: v\nIPA: /get prəˈmoʊt/\nVí dụ: She was promoted after showing great ability. — Cô ấy được thăng chức sau khi thể hiện năng lực tốt.\nNguồn: Toeic.pdf · Phần 03 · trang 13",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2c4fa7965a226613",
      "deckId": "toeic-part-03",
      "front": "invest in Sth",
      "back": "đầu tư",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈvest/\nVí dụ: They invested in a new factory. — Họ đã đầu tư vào một nhà máy mới.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c67d35f57b1c151d",
      "deckId": "toeic-part-03",
      "front": "make a deposit",
      "back": "đặt cọc",
      "note": "Từ loại / cấu trúc: v\nIPA: /meɪk ə dɪˈpɑː.zɪt/\nVí dụ: He made a deposit for the equipment. — Anh ấy đã đặt cọc (để mua) thiết bị.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e20a548f23fa36bc",
      "deckId": "toeic-part-03",
      "front": "increase",
      "back": "tăng lên",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈkriːs/\nVí dụ: Sales increased after the advertisement. — Doanh số tăng sau quảng cáo.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b2dc971f4895ca1f",
      "deckId": "toeic-part-03",
      "front": "decrease",
      "back": "giảm đi",
      "note": "Từ loại / cấu trúc: v\nIPA: /dɪˈkriːs/\nVí dụ: Costs decreased last year. — Chi phí đã giảm vào năm ngoái.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e59117f77e68d94b",
      "deckId": "toeic-part-03",
      "front": "enhance Sth",
      "back": "nâng cao/ cải thiện ( = improve)",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈhæns/\nVí dụ: The company enhanced its service quality. — Công ty nâng cao chất lượng dịch vụ.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-61c5013c163571f3",
      "deckId": "toeic-part-03",
      "front": "encourage Sb to do Sth",
      "back": "khuyến khích",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈkɜːrɪdʒ/\nVí dụ: The manager encouraged staff to participate. — Quản lý khuyến khích nhân viên tham gia.\nNguồn: Toeic.pdf · Phần 03 · trang 14\nCũng xuất hiện: Toeic.pdf · Phần 04 · trang 20\nNghĩa/cách dùng bổ sung trong tài liệu: khuyến khích ai làm gì",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0429a01fcdc5f001",
      "deckId": "toeic-part-03",
      "front": "activate Sth",
      "back": "kích hoạt",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈæktɪveɪt/\nVí dụ: Please activate the system before use. — Vui lòng kích hoạt hệ thống trước khi dùng.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2439bdac5811898c",
      "deckId": "toeic-part-03",
      "front": "keep up with Sb/ Sth",
      "back": "theo kịp với",
      "note": "Từ loại / cấu trúc: v\nIPA: /kiːp ʌp wɪð/\nVí dụ: He tries to keep up with new developments. — Anh ấy cố gắng theo kịp với sự phát triển mới.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5551abce08669a77",
      "deckId": "toeic-part-03",
      "front": "turn down Sth",
      "back": "vặn nhỏ (âm lượng) / từ chối",
      "note": "Từ loại / cấu trúc: v\nIPA: /tɜːrn daʊn/\nVí dụ: She turned down the radio. — Cô ấy vặn nhỏ đài.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0d2216989b3ed911",
      "deckId": "toeic-part-03",
      "front": "take place",
      "back": "diễn ra (gần giống “happen / occur” - xảy ra)",
      "note": "Từ loại / cấu trúc: v\nIPA: /teɪk pleɪs/\nVí dụ: The meeting will take place tomorrow. — Cuộc họp sẽ diễn ra vào ngày mai.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3fea322a65d17aa9",
      "deckId": "toeic-part-03",
      "front": "used to do Sth",
      "back": "đã từng",
      "note": "Từ loại / cấu trúc: v\nIPA: /juːst tuː/\nVí dụ: He used to work in a factory. — Anh ấy đã từng làm việc trong một nhà máy.\nNguồn: Toeic.pdf · Phần 03 · trang 14",
      "tags": "TOEIC, Phần 03",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7f7cc810fb99b8ef",
      "deckId": "toeic-part-04",
      "front": "be likely to + V",
      "back": "có thể/ có khả năng (khách quan) sẽ làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ˈlaɪkli/\nVí dụ: The price is likely to increase. — Giá có khả năng sẽ tăng.\nNguồn: Toeic.pdf · Phần 04 · trang 19\nCũng xuất hiện: Toeic.pdf · Phần 06 · trang 32\nNghĩa/cách dùng bổ sung trong tài liệu: có khả năng (khách quan)",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3db9f08cd31e36e1",
      "deckId": "toeic-part-04",
      "front": "be able to + V",
      "back": "có khả năng (năng lực) làm gì",
      "note": "IPA: /ˈeɪbəl/\nVí dụ: She is able to complete the task. — Cô ấy có thể hoàn thành nhiệm vụ.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-19189212f54b289a",
      "deckId": "toeic-part-04",
      "front": "be willing to + V",
      "back": "sẵn lòng làm gì",
      "note": "IPA: /ˈwɪlɪŋ/\nVí dụ: He is willing to help the team. — Anh ấy sẵn lòng giúp đỡ nhóm.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bc1e4ae7f143b3ea",
      "deckId": "toeic-part-04",
      "front": "be supposed to + V",
      "back": "đáng lẽ / phải làm gì (theo kế hoạch)",
      "note": "IPA: /səˈpoʊzd/\nVí dụ: Employees are supposed to attend the meeting. — Nhân viên phải tham dự cuộc họp.\nNguồn: Toeic.pdf · Phần 04 · trang 19\nCũng xuất hiện: Toeic.pdf · Phần 06 · trang 32\nNghĩa/cách dùng bổ sung trong tài liệu: phải/ đáng lẽ làm gì",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f2576b07a79c4a7b",
      "deckId": "toeic-part-04",
      "front": "be ready to + V",
      "back": "sẵn sàng làm gì",
      "note": "IPA: /ˈredi/\nVí dụ: The manager is ready to approve the plan. — Quản lý sẵn sàng phê duyệt kế hoạch.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4bb7f579f781b2da",
      "deckId": "toeic-part-04",
      "front": "be about to + V",
      "back": "sắp sửa làm gì",
      "note": "IPA: /əˈbaʊt/\nVí dụ: The meeting is about to take place. — Cuộc họp sắp diễn ra.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ffad79343e12b0c2",
      "deckId": "toeic-part-04",
      "front": "be eligible to + V / for Sth",
      "back": "đủ điều kiện làm gì",
      "note": "IPA: /ˈelɪdʒəbl/\nVí dụ: She is eligible to be promoted/ for promotion. — Cô ấy đủ điều kiện được thăng chức.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d74d7149266a2f6b",
      "deckId": "toeic-part-04",
      "front": "be pleased to + V",
      "back": "vui lòng khi làm gì",
      "note": "IPA: /pliːzd/\nVí dụ: We are pleased to announce the results. — Chúng tôi vui mừng thông báo kết quả.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fe2ac990a4627d72",
      "deckId": "toeic-part-04",
      "front": "effort to + V",
      "back": "sự nỗ lực làm gì",
      "note": "Từ loại / cấu trúc: cụm N\nIPA: /ˈefərt/\nVí dụ: The effort to improve service was successful. — Nỗ lực cải thiện dịch vụ đã thành công.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a95a40e26f0c0db7",
      "deckId": "toeic-part-04",
      "front": "way to + V",
      "back": "cách làm gì",
      "note": "Từ loại / cấu trúc: cụm N\nIPA: /weɪ/\nVí dụ: This is the best way to conduct a survey. — Đây là cách tốt nhất để tiến hành khảo sát.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1f9d7971e4c0fdef",
      "deckId": "toeic-part-04",
      "front": "right to + V",
      "back": "quyền làm gì",
      "note": "Từ loại / cấu trúc: cụm N\nIPA: /raɪt/\nVí dụ: Employees have the right to refuse unsafe work. — Nhân viên có quyền từ chối công việc nguy hiểm.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fc46a4bb6e9f6535",
      "deckId": "toeic-part-04",
      "front": "opportunity to + V",
      "back": "cơ hội làm gì",
      "note": "Từ loại / cấu trúc: cụm N\nIPA: /ˌɑːpərˈtuːnəti/\nVí dụ: She has the opportunity to work abroad. — Cô ấy có cơ hội làm việc ở nước ngoài.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-38d2e280ba35b66b",
      "deckId": "toeic-part-04",
      "front": "decision to + V",
      "back": "quyết định làm gì",
      "note": "Từ loại / cấu trúc: cụm N\nIPA: /dɪˈsɪʒən/\nVí dụ: The decision to invest was risky. — Quyết định đầu tư là mạo hiểm.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0a46f4c030e8c261",
      "deckId": "toeic-part-04",
      "front": "agree to + V",
      "back": "đồng ý làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈɡriː/\nVí dụ: They agreed to support the project. — Họ đồng ý hỗ trợ dự án.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-48ebcb174e8627b7",
      "deckId": "toeic-part-04",
      "front": "plan to + V",
      "back": "có kế hoạch làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /plæn/\nVí dụ: The company plans to expand production. — Công ty có kế hoạch mở rộng sản xuất.\nNguồn: Toeic.pdf · Phần 04 · trang 19",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e2cf82dc8c0938f8",
      "deckId": "toeic-part-04",
      "front": "offer to + V",
      "back": "đề nghị làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈɔːfər/\nVí dụ: He offered to help with the report. — Anh ấy đề nghị giúp với báo cáo.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-181b164e03c29ccf",
      "deckId": "toeic-part-04",
      "front": "propose to + V",
      "back": "đề xuất làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /prəˈpoʊz/\nVí dụ: She proposed to develop a new system. — Cô ấy đề xuất phát triển hệ thống mới.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4d8c84053edab17e",
      "deckId": "toeic-part-04",
      "front": "hope to + V",
      "back": "hy vọng làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /hoʊp/\nVí dụ: We hope to increase sales this year. — Chúng tôi hy vọng tăng doanh số năm nay.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2b0a3e5fd947395b",
      "deckId": "toeic-part-04",
      "front": "expect to + V",
      "back": "mong đợi/ kỳ vọng làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪkˈspekt/\nVí dụ: The company expects to grow quickly. — Công ty kỳ vọng phát triển nhanh.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-022dbe7cd318b77b",
      "deckId": "toeic-part-04",
      "front": "would like to + V",
      "back": "muốn làm gì",
      "note": "Cách diễn đạt liên quan: want to V\nTừ loại / cấu trúc: v\nIPA: /wʊd laɪk/\nVí dụ: I would like to apply for the job. — Tôi muốn nộp đơn xin việc.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9fd7d6be27921142",
      "deckId": "toeic-part-04",
      "front": "afford to + V",
      "back": "đủ tài chính/ năng lực mua gì/ làm gì",
      "note": "Cách diễn đạt liên quan: afford Sth\nTừ loại / cấu trúc: v\nIPA: /əˈfɔːrd/\nVí dụ: He cannot afford to buy new equipment. (He can’t afford new equipment) — Anh ấy không đủ tiền mua thiết bị mới.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c4d70c78708d1c67",
      "deckId": "toeic-part-04",
      "front": "would like Sb to + V",
      "back": "muốn ai làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /wʊd laɪk/\nVí dụ: I would like you to join the meeting. — Tôi muốn bạn tham gia cuộc họp.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-474f923f541582e1",
      "deckId": "toeic-part-04",
      "front": "tell Sb to + V",
      "back": "bảo ai làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /tel/\nVí dụ: The manager told him to finish the task. — Quản lý bảo anh ấy hoàn thành nhiệm vụ.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c28b4b08d0470503",
      "deckId": "toeic-part-04",
      "front": "allow Sb to + V",
      "back": "cho phép ai làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈlaʊ/\nVí dụ: The company allows employees to work remotely. — Công ty cho phép nhân viên làm việc từ xa.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9c5da1379e4b78e9",
      "deckId": "toeic-part-04",
      "front": "force Sb to + V",
      "back": "ép buộc ai làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /fɔːrs/\nVí dụ: They forced him to resign. — Họ ép buộc anh ấy nghỉ việc.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ac2076104de965e2",
      "deckId": "toeic-part-04",
      "front": "advise Sb to + V",
      "back": "khuyên ai làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ədˈvaɪz/\nVí dụ: She advised me to check the report. — Cô ấy khuyên tôi kiểm tra báo cáo.\nNguồn: Toeic.pdf · Phần 04 · trang 20\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ba4718676acb9ec5",
      "deckId": "toeic-part-04",
      "front": "ask Sb to + V",
      "back": "yêu cầu ai làm gì",
      "note": "Cách diễn đạt liên quan: require Sb to V\nTừ loại / cấu trúc: v\nIPA: /æsk/\nVí dụ: He asked her to conduct a survey. — Anh ấy yêu cầu cô ấy khảo sát.\nNguồn: Toeic.pdf · Phần 04 · trang 20\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 71\nNghĩa/cách dùng bổ sung trong tài liệu: yêu cầu / nhờ/ bảo ai làm gì (thân mật)",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bc69a9faebe234a7",
      "deckId": "toeic-part-04",
      "front": "be subject to + Sth",
      "back": "có thể bị/ chịu/ phải phụ thuộc vào điều gì đó",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ˈsʌbdʒɪkt/\nVí dụ: This plan is subject to approval. — Kế hoạch này phải được phê duyệt\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f1ef0c83eae85924",
      "deckId": "toeic-part-04",
      "front": "It’s too difficult to V",
      "back": "quá khó để làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ˈdɪfɪkəlt/\nVí dụ: It’s too difficult to complete the task. — Quá khó để hoàn thành nhiệm vụ.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ec6ddecbfc4a103b",
      "deckId": "toeic-part-04",
      "front": "It’s important to V",
      "back": "quan trọng là làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ɪmˈpɔːrtənt /\nVí dụ: It’s important to follow the instructions. — Quan trọng là phải tuân theo hướng dẫn.\nNguồn: Toeic.pdf · Phần 04 · trang 20",
      "tags": "TOEIC, Phần 04",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ea7152ebd259c2fa",
      "deckId": "toeic-part-05",
      "front": "enjoy V-ing",
      "back": "thích làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪnˈdʒɔɪ/\nVí dụ: She enjoys working in this company. — Cô ấy thích làm việc ở công ty này.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9dbc5f6203d54975",
      "deckId": "toeic-part-05",
      "front": "consider V-ing",
      "back": "cân nhắc làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /kənˈsɪdər/\nVí dụ: They are considering expanding the business. — Họ đang cân nhắc mở rộng kinh doanh.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ae64e36e75cbb428",
      "deckId": "toeic-part-05",
      "front": "suggest V-ing",
      "back": "gợi ý làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /səˈdʒest/\nVí dụ: He suggested conducting a survey. — Anh ấy gợi ý tiến hành khảo sát.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c0e32f8d1a4c24e6",
      "deckId": "toeic-part-05",
      "front": "miss V-ing",
      "back": "bỏ lỡ việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /mɪs/\nVí dụ: She missed attending the meeting. — Cô ấy đã bỏ lỡ (việc tham dự) cuộc họp.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4c027e3169f67b4b",
      "deckId": "toeic-part-05",
      "front": "postpone V-ing",
      "back": "trì hoãn việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /poʊsˈpoʊn/\nVí dụ: They postponed launching the product. — Họ hoãn việc ra mắt sản phẩm.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-911bf6fb3a66d914",
      "deckId": "toeic-part-05",
      "front": "risk V-ing",
      "back": "mạo hiểm làm gì/ đánh liều làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /rɪsk/\nVí dụ: He risked quitting his job. — Anh ấy mạo hiểm bỏ việc.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-61ae682baab76ae8",
      "deckId": "toeic-part-05",
      "front": "practice V-ing",
      "back": "luyện tập việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈpræktɪs/\nVí dụ: She practices speaking English everyday. — Cô ấy luyện nói tiếng Anh mỗi ngày.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0946f06d6169a753",
      "deckId": "toeic-part-05",
      "front": "have difficulty V-ing",
      "back": "gặp khó khăn trong việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈdɪfɪkəlti/\nVí dụ: He has difficulty understanding the report. — Anh ấy gặp khó khăn trong việc hiểu báo cáo.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8c5c6507c0d0bb35",
      "deckId": "toeic-part-05",
      "front": "give up V-ing",
      "back": "từ bỏ việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɡɪv ʌp/\nVí dụ: He gave up applying for the job. — Anh ấy đã từ bỏ việc nộp đơn xin việc.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a7a4508e83dc639f",
      "deckId": "toeic-part-05",
      "front": "keep V-ing",
      "back": "tiếp tục làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /kiːp/\nVí dụ: She keeps improving her skills. — Cô ấy tiếp tục cải thiện kỹ năng của mình.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6e91558e13213650",
      "deckId": "toeic-part-05",
      "front": "finish V-ing",
      "back": "hoàn thành việc gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈfɪnɪʃ/\nVí dụ: He finished writing the report. — Anh ấy đã hoàn thành xong việc viết báo cáo.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e5cb93e41d94076a",
      "deckId": "toeic-part-05",
      "front": "admit V-ing",
      "back": "thừa nhận đã làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /ədˈmɪt/\nVí dụ: She admitted making a mistake. — Cô ấy thừa nhận đã mắc lỗi.\nNguồn: Toeic.pdf · Phần 05 · trang 25\nCũng xuất hiện: Toeic.pdf · Phần 06 · trang 32\nNghĩa/cách dùng bổ sung trong tài liệu: thừa nhận đã làm việc gì",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3a10aa87999521d2",
      "deckId": "toeic-part-05",
      "front": "deny V-ing",
      "back": "phủ nhận điều gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /dɪˈnaɪ/\nVí dụ: He denied breaking the rules. — Anh ấy phủ nhận vi phạm quy định.\nNguồn: Toeic.pdf · Phần 05 · trang 25\nCũng xuất hiện: Toeic.pdf · Phần 06 · trang 32\nNghĩa/cách dùng bổ sung trong tài liệu: phủ nhận đã làm việc gì",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-07487e7b271e113b",
      "deckId": "toeic-part-05",
      "front": "don’t mind V-ing",
      "back": "không ngại làm gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /maɪnd/\nVí dụ: I don’t mind working overtime. — Tôi không ngại làm thêm giờ.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6cafb19fb0b407ae",
      "deckId": "toeic-part-05",
      "front": "be busy V-ing",
      "back": "bận làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ˈbɪzi/\nVí dụ: She is busy preparing a report. — Cô ấy đang bận chuẩn bị báo cáo.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d919755c7c51589c",
      "deckId": "toeic-part-05",
      "front": "be responsible for V-ing",
      "back": "chịu trách nhiệm việc gì",
      "note": "Cách diễn đạt liên quan: be in charge of V-ing\nIPA: /rɪˈspɑːnsəbl fɔːr/\nVí dụ: He is responsible for managing the team. — Anh ấy chịu trách nhiệm quản lý nhóm.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-da3929ad06ddd59d",
      "deckId": "toeic-part-05",
      "front": "be aware of V-ing / Sth",
      "back": "nhận thức về điều gì/ biết về điều gì",
      "note": "IPA: /əˈwer əv /\nVí dụ: Employees are aware of company rules. — Nhân viên nhận thức về quy định của công ty.\nNguồn: Toeic.pdf · Phần 05 · trang 25",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8800c41d1245f533",
      "deckId": "toeic-part-05",
      "front": "be capable of V-ing",
      "back": "có khả năng/ năng lực làm gì",
      "note": "Cách diễn đạt liên quan: be able to V\nIPA: /ˈkeɪpəbl əv /\nVí dụ: She is capable of handling the project. — Cô ấy có khả năng xử lý dự án.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3b4db845e726432d",
      "deckId": "toeic-part-05",
      "front": "be eligible for Sth/ V-ing",
      "back": "đủ điều kiện làm gì",
      "note": "Cách diễn đạt liên quan: be eligible to V\nIPA: /ˈelɪdʒəbl fɔːr/\nVí dụ: He is eligible for promotion. — Anh ấy đủ điều kiện để được thăng chức.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-abb6acfec2481bd7",
      "deckId": "toeic-part-05",
      "front": "be in charge of Sth/ V-ing",
      "back": "phụ trách/ chịu trách nhiệm việc gì",
      "note": "IPA: /tʃɑːrdʒ əv /\nVí dụ: She is in charge of organizing the event. — Cô ấy phụ trách tổ chức sự kiện.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d542823c6409c8e3",
      "deckId": "toeic-part-05",
      "front": "be dedicated to V-ing",
      "back": "tận tụy với việc gì",
      "note": "Cách diễn đạt liên quan: be devoted to V-ing\nIPA: /ˈdedɪkeɪtɪd tuː/\nVí dụ: He is devoted to improving service quality. — Anh ấy tận tụy cải thiện dịch vụ.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dd25770f17390528",
      "deckId": "toeic-part-05",
      "front": "be used to V-ing",
      "back": "quen với việc gì",
      "note": "IPA: /juːst tuː/\nVí dụ: She is used to working under pressure. — Cô ấy quen làm việc dưới áp lực.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f0e71c82023ab06d",
      "deckId": "toeic-part-05",
      "front": "be committed to V-ing",
      "back": "cam kết điều gì",
      "note": "IPA: /kəˈmɪtɪd tuː/\nVí dụ: The company is committed to developing new products. — Công ty cam kết phát triển sản phẩm mới.\nNguồn: Toeic.pdf · Phần 05 · trang 26\nCũng xuất hiện: Toeic.pdf · Phần 06 · trang 32\nNghĩa/cách dùng bổ sung trong tài liệu: cam kết làm điều gì",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6407c4c82acf76a0",
      "deckId": "toeic-part-05",
      "front": "be opposed to V-ing",
      "back": "phản đối việc gì",
      "note": "Cách diễn đạt liên quan: to object to V-ing\nIPA: /əˈpoʊzd tuː/\nVí dụ: They are opposed to changing the policy. — Họ phản đối thay đổi chính sách.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6af28bbf12ce060e",
      "deckId": "toeic-part-05",
      "front": "spend time V-ing",
      "back": "dành thời gian làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /spend taɪm/\nVí dụ: He spends time reviewing reports. — Anh ấy dành thời gian xem lại báo cáo.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cfe0e15d15ad7a0b",
      "deckId": "toeic-part-05",
      "front": "spend money on Sth / V-ing",
      "back": "tiêu tiền vào việc gì",
      "note": "IPA: / spend ˈmʌni/\nVí dụ: The company spends money on advertising. — Công ty chi tiền cho quảng cáo.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-89b1c37f6a31c45d",
      "deckId": "toeic-part-05",
      "front": "be worth V-ing",
      "back": "đáng làm",
      "note": "IPA: /wɜːrθ/\nVí dụ: This project is worth investing in. — Dự án này đáng để đầu tư.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1e0f6db5f8cd7c29",
      "deckId": "toeic-part-05",
      "front": "prior to V-ing",
      "back": "trước khi làm gì",
      "note": "Cách diễn đạt liên quan: before V-ing\nIPA: /ˈpraɪər/\nVí dụ: Prior to launching the product, they conducted a survey. — Trước khi ra mắt sản phẩm, họ đã khảo sát.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fb87c90d7ce495ee",
      "deckId": "toeic-part-05",
      "front": "in addition to V-ing",
      "back": "ngoài việc gì ra",
      "note": "IPA: /əˈdɪʃən/\nVí dụ: In addition to working full-time, she studies English. — Ngoài làm việc full-time, cô ấy học tiếng Anh.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-87327b25ac12ad98",
      "deckId": "toeic-part-05",
      "front": "It’s no use V-ing",
      "back": "vô ích khi làm gì",
      "note": "IPA: /juːs/\nVí dụ: It’s no use trying to fix the problem now. — Việc cố sửa vấn đề lúc này thật vô ích. / Thật vô ích khi cố sửa vấn đề lúc này.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e0d0a63db35687d9",
      "deckId": "toeic-part-05",
      "front": "It’s useful to V",
      "back": "hữu ích khi làm gì",
      "note": "IPA: /ˈjuːsfəl/\nVí dụ: It’s useful to review vocabulary everyday. — Việc ôn từ vựng hàng ngày rất hữu ích. / Thật hữu ích khi ôn từ hằng ngày.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9b533dbbad57fb53",
      "deckId": "toeic-part-05",
      "front": "It’s easy to V",
      "back": "dễ làm gì",
      "note": "IPA: /ˈiːzi/\nVí dụ: It’s easy to use this software. — Phần mềm này thật dễ sử dụng. / Thật dễ dàng khi sử dụng phần mềm này.\nNguồn: Toeic.pdf · Phần 05 · trang 26",
      "tags": "TOEIC, Phần 05",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c39f78c076e18219",
      "deckId": "toeic-part-06",
      "front": "can’t help V-ing",
      "back": "không thể ngừng làm điều gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /kænt help/\nVí dụ: She can’t help checking emails. — Cô ấy không thể ngừng kiểm tra email.\nNguồn: Toeic.pdf · Phần 06 · trang 31",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-71a1f27b49bfcf9a",
      "deckId": "toeic-part-06",
      "front": "avoid V-ing",
      "back": "tránh làm điều gì",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈvɔɪd/\nVí dụ: He avoids making mistakes. — Anh ấy tránh mắc lỗi.\nNguồn: Toeic.pdf · Phần 06 · trang 31",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4d75b95e2cf339f2",
      "deckId": "toeic-part-06",
      "front": "object to V-ing",
      "back": "phản đối làm điều gì",
      "note": "Cách diễn đạt liên quan: be opposed to V-ing\nTừ loại / cấu trúc: cấu trúc\nIPA: /əbˈdʒekt tu:/\nVí dụ: They object to changing the policy. — Họ phản đối thay đổi chính sách.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-92d9e06b37e884fe",
      "deckId": "toeic-part-06",
      "front": "be accustomed to V-ing",
      "back": "quen với việc gì",
      "note": "Cách diễn đạt liên quan: be used to V-ing\nTừ loại / cấu trúc: cấu trúc\nIPA: /əˈkʌstəmd tu:/\nVí dụ: She is accustomed to working overtime. — Cô ấy quen với việc làm thêm giờ.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-83294e998dfa0ed5",
      "deckId": "toeic-part-06",
      "front": "be advised to V",
      "back": "được khuyên làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /ədˈvaɪzd/\nVí dụ: Employees are advised to arrive early. — Nhân viên được khuyên đến sớm.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b3eb632fa8e337ad",
      "deckId": "toeic-part-06",
      "front": "be scheduled to V / for Sth",
      "back": "được lên lịch làm gì",
      "note": "IPA: /ˈskedʒuːld/\nVí dụ: The meeting is scheduled to start at 9. — Cuộc họp được lên lịch/ dự kiến bắt đầu lúc 9h.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-241ed1c0d1cc7829",
      "deckId": "toeic-part-06",
      "front": "be allowed to V",
      "back": "được phép làm gì",
      "note": "IPA: /əˈlaʊd/\nVí dụ: Staff are allowed to work remotely. — Nhân viên được phép làm việc từ xa.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-62ee68e1090fca43",
      "deckId": "toeic-part-06",
      "front": "be reminded to V",
      "back": "được nhắc làm gì",
      "note": "IPA: /rɪˈmaɪndɪd/\nVí dụ: She was reminded to submit the report. — Cô ấy được nhắc nộp báo cáo.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ed4eb0128df5adc0",
      "deckId": "toeic-part-06",
      "front": "be expected to V",
      "back": "được kỳ vọng làm gì",
      "note": "IPA: /ɪkˈspektɪd/\nVí dụ: Staff are expected to meet deadlines. — Nhân viên được kỳ vọng đáp ứng đúng hạn.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fcce1d2a754f7dbc",
      "deckId": "toeic-part-06",
      "front": "either of + the Ns",
      "back": "một trong hai (người/ vật)",
      "note": "Từ loại / cấu trúc: số ít\nIPA: /ˈiːðər əv/\nVí dụ: Either of the plans is acceptable. — Một trong hai kế hoạch đều có thể chấp nhận được.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1b132485dc0b3c95",
      "deckId": "toeic-part-06",
      "front": "neither of + the Ns",
      "back": "không cái nào trong 2",
      "note": "Từ loại / cấu trúc: số ít\nIPA: /ˈniðər əv/\nVí dụ: Neither of the options is suitable. — Không lựa chọn nào là phù hợp cả.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4d9e5897ecdd5de3",
      "deckId": "toeic-part-06",
      "front": "not only S1 but also S2",
      "back": "không những ... mà còn ...",
      "note": "Từ loại / cấu trúc: chia theo S2\nIPA: /nɒt ˈəʊnli ... bət ˈɔːlsəʊ ... /\nVí dụ: Not only the manager but also staff are involved. — Không những quản lý mà còn cả nhân viên cũng tham gia.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ec3b3433be1307f5",
      "deckId": "toeic-part-06",
      "front": "either S1 or S2",
      "back": "hoặc S1 hoặc S2",
      "note": "Từ loại / cấu trúc: chia theo S2\nIPA: /ˈiːðər ... ɔːr ... /\nVí dụ: Either the manager or the staff is responsible. — Hoặc quản lý hoặc nhân viên chịu trách nhiệm.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-048c75beafd40bbe",
      "deckId": "toeic-part-06",
      "front": "neither S1 nor S2",
      "back": "không S1, mà cũng không S2 (cả 2 đều không được)",
      "note": "Từ loại / cấu trúc: chia theo S2\nIPA: /ˈniːðər ... nɔːr ... /\nVí dụ: Neither the report nor the data is correct. — Cả báo cáo và dữ liệu đều sai.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-304e620c7703ed1c",
      "deckId": "toeic-part-06",
      "front": "the number of + Ns",
      "back": "số lượng (1 con số)",
      "note": "Từ loại / cấu trúc: số ít\nIPA: /ðə ˈnʌmbər əv/\nVí dụ: The number of employees is increasing. — Số lượng nhân viên đang tăng lên.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f955debac4a307a7",
      "deckId": "toeic-part-06",
      "front": "a number of + Ns",
      "back": "nhiều",
      "note": "Cách diễn đạt liên quan: many / a lot of\nTừ loại / cấu trúc: số nhiều\nIPA: /ə ˈnʌmbər əv/\nVí dụ: A number of employees are absent. — Nhiều nhân viên vắng mặt.\nNguồn: Toeic.pdf · Phần 06 · trang 32",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ac9bcae277133f88",
      "deckId": "toeic-part-06",
      "front": "a lot of + N",
      "back": "nhiều",
      "note": "Từ loại / cấu trúc: theo N đi kèm\nIPA: /ə lot əv/\nVí dụ: A lot of employees are absent. — Nhiều nhân viên vắng mặt.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eea5a2f5951f39f1",
      "deckId": "toeic-part-06",
      "front": "most of + N",
      "back": "hầu hết",
      "note": "Từ loại / cấu trúc: theo N đi kèm\nIPA: /moʊst əv/\nVí dụ: Most of the staff are present. — Hầu hết nhân viên đều có mặt.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d7a5406046c994a0",
      "deckId": "toeic-part-06",
      "front": "several + Ns",
      "back": "một vài",
      "note": "Từ loại / cấu trúc: số nhiều\nIPA: /ˈsevərəl/\nVí dụ: Several workers are late. — Một vài công nhân đến muộn.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-80fb016c88e440f2",
      "deckId": "toeic-part-06",
      "front": "a few + Ns",
      "back": "một vài (đếm được)",
      "note": "Từ loại / cấu trúc: số nhiều\nIPA: /ə fjuː/\nVí dụ: A few customers are waiting. — Một vài khách hàng đang chờ.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e352328c1f54a4a5",
      "deckId": "toeic-part-06",
      "front": "a little + N",
      "back": "một ít (không đếm được)",
      "note": "Từ loại / cấu trúc: số ít\nIPA: /ə ˈlɪtl/\nVí dụ: A little information is available. — Có một ít thông tin.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-87790f55a49b8ba4",
      "deckId": "toeic-part-06",
      "front": "a wide range of + Ns",
      "back": "nhiều loại",
      "note": "Cách diễn đạt liên quan: many/ a lot of\nTừ loại / cấu trúc: theo N (thường số nhiều)\nIPA: /ə waɪd reɪndʒ əv/\nVí dụ: A wide range of products are available. — Nhiều loại sản phẩm có sẵn.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5a67e365df722d99",
      "deckId": "toeic-part-06",
      "front": "a variety of + Ns",
      "back": "nhiều loại đa dạng",
      "note": "Cách diễn đạt liên quan: many/ a lot of\nTừ loại / cấu trúc: theo N (thường số nhiều)\nIPA: /ə vəˈraɪəti əv/\nVí dụ: A variety of goods are sold here. — Nhiều loại hàng hóa đa dạng được bán ở đây.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f839017f643e7226",
      "deckId": "toeic-part-06",
      "front": "a series of + Ns",
      "back": "một chuỗi/ một loạt",
      "note": "Từ loại / cấu trúc: số ít\nIPA: /ə ˈsɪriːz əv/\nVí dụ: A series of events is planned. — Một loạt sự kiện được lên kế hoạch.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ddd2be21d59d4721",
      "deckId": "toeic-part-06",
      "front": "numerous + Ns",
      "back": "rất nhiều",
      "note": "Từ loại / cấu trúc: số nhiều\nIPA: /ˈnuːmərəs/\nVí dụ: Numerous complaints have been received. — Rất nhiều khiếu nại đã được nhận.\nNguồn: Toeic.pdf · Phần 06 · trang 33",
      "tags": "TOEIC, Phần 06",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3a892dea6aab4045",
      "deckId": "toeic-part-07",
      "front": "be covered with Sth",
      "back": "bị che phủ bởi cái gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /bi ˈkʌvərd wɪð/\nVí dụ: The table is covered with documents. — Bàn bị che phủ bởi tài liệu.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ee1867098035ae8f",
      "deckId": "toeic-part-07",
      "front": "be faced with Sth",
      "back": "đối mặt với vấn đề gì",
      "note": "IPA: /bi feɪst wɪð/\nVí dụ: The company is faced with financial problems. — Công ty đối mặt với vấn đề tài chính.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-74534a8ae31171d0",
      "deckId": "toeic-part-07",
      "front": "be equipped with Sth",
      "back": "được trang bị cái gì",
      "note": "IPA: /bi ɪˈkwɪpt wɪð/\nVí dụ: The office is equipped with modern equipment. — Văn phòng được trang bị thiết bị hiện đại.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fced4449426af73e",
      "deckId": "toeic-part-07",
      "front": "be filled with Sth",
      "back": "được lấp đầy/ đổ đầy bởi những gì/ những ai",
      "note": "IPA: /bi fɪld wɪð/\nVí dụ: The room is filled with employees. — Phòng đầy nhân viên.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-60a26936b181d087",
      "deckId": "toeic-part-07",
      "front": "be located in",
      "back": "tọa lạc tại đâu/ địa chỉ ở đâu",
      "note": "Cách diễn đạt trong tài liệu: be located in / at\nIPA: /bi ˈloʊkeɪtɪd ɪn/ / /bi ˈloʊkeɪtɪd æt/\nVí dụ: The factory is located in the city. — Nhà máy nằm trong thành phố.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": "at"
    },
    {
      "id": "toeic-b2231cf2abc429a9",
      "deckId": "toeic-part-07",
      "front": "be dependent on Sth",
      "back": "phụ thuộc vào cái gì",
      "note": "IPA: /bi dɪˈpendənt ɑːn/\nVí dụ: Success is dependent on effort. — Thành công phụ thuộc vào nỗ lực.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fabce72a16d5ceb6",
      "deckId": "toeic-part-07",
      "front": "be known as",
      "back": "được biết đến như là/ với tư cách là",
      "note": "IPA: /bi ˈnoʊn æz/\nVí dụ: He is known as a professional accountant. — Anh ấy được biết đến là kế toán chuyên nghiệp.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7d03d9da27fc61f8",
      "deckId": "toeic-part-07",
      "front": "be interested in Sth",
      "back": "quan tâm đến điều gì/ thích điều gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /bi ˈɪntrəstɪd ɪn/\nVí dụ: She is interested in developing new projects. — Cô ấy quan tâm đến phát triển dự án.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7b966e60496208f6",
      "deckId": "toeic-part-07",
      "front": "be satisfied with Sth",
      "back": "hài lòng với điều gì",
      "note": "IPA: /bi ˈsætɪsfaɪd wɪð/\nVí dụ: Customers are satisfied with the service. — Khách hàng hài lòng với dịch vụ.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0c5b2bd82b5b61a0",
      "deckId": "toeic-part-07",
      "front": "be excited about Sth",
      "back": "hào hứng về điều gì",
      "note": "IPA: /bi ɪkˈsaɪtɪd əˈbaʊt/\nVí dụ: Employees are excited about the new policy. — Nhân viên hào hứng với chính sách.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3ba0cce5fd3fd10d",
      "deckId": "toeic-part-07",
      "front": "be surprised at / by Sth",
      "back": "ngạc nhiên về cái gì",
      "note": "IPA: /bi sərˈpraɪzd æt/ / /bi sərˈpraɪzd baɪ/\nVí dụ: She was surprised at/ by the results. — Cô ấy ngạc nhiên về kết quả.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d54b41adbb791020",
      "deckId": "toeic-part-07",
      "front": "be concerned about Sth",
      "back": "lo ngại về/ quan ngại về vấn đề gì",
      "note": "Cách diễn đạt liên quan: be worried about\nIPA: /bi kənˈsɜːrnd əˈbaʊt/\nVí dụ: The manager is concerned about the delay. — Quản lý lo ngại về sự chậm trễ.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eac3e92c4221859b",
      "deckId": "toeic-part-07",
      "front": "be worried about Sth",
      "back": "lo lắng về việc gì",
      "note": "IPA: /bi ˈwɜːrid əˈbaʊt/\nVí dụ: He is worried about the project. — Anh ấy lo về dự án.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fb480e6f0ed95872",
      "deckId": "toeic-part-07",
      "front": "be confused about/ by Sth",
      "back": "bối rối/ khó hiểu về cái gì ( # confused with: nhầm lẫn cái gì)",
      "note": "IPA: /bi kənˈfjuːzd wɪð/ / /bi kənˈfjuːzd əˈbaʊt/\nVí dụ: She is confused about the instructions. — Cô ấy bối rối về hướng dẫn.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eb52b55f8c414977",
      "deckId": "toeic-part-07",
      "front": "be bored with Sth",
      "back": "chán ngán điều gì",
      "note": "IPA: /bi bɔːrd wɪð/\nVí dụ: He is bored with repetitive tasks. — Anh ấy chán ngán công việc lặp đi lặp lại.\nNguồn: Toeic.pdf · Phần 07 · trang 38",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9a2a3349760baf6d",
      "deckId": "toeic-part-07",
      "front": "be engaged in Sth",
      "back": "tham gia tích cực vào việc gì",
      "note": "Cách diễn đạt liên quan: be involved in\nTừ loại / cấu trúc: cấu trúc\nIPA: /bi ɪnˈɡeɪdʒd ɪn/\nVí dụ: She is engaged in a research project. — Cô ấy tham gia tích cực vào dự án nghiên cứu.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fe0e819caafbac65",
      "deckId": "toeic-part-07",
      "front": "be involved in Sth",
      "back": "tham gia/ dính líu vào việc gì",
      "note": "IPA: /bi ɪnˈvɑːlvd ɪn/\nVí dụ: Many employees are involved in the meeting. — Nhiều nhân viên tham gia vào cuộc họp.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-480ca826f0a0365d",
      "deckId": "toeic-part-07",
      "front": "be related to Sth",
      "back": "liên quan đến/ có mối quan hệ với cái gì",
      "note": "Cách diễn đạt liên quan: be associated with\nIPA: /bi rɪˈleɪtɪd tuː/\nVí dụ: This issue is related to finance. — Vấn đề này liên quan đến tài chính.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-44ce29db5776cd34",
      "deckId": "toeic-part-07",
      "front": "be associated with Sth",
      "back": "liên quan/ gắn với cái gì",
      "note": "IPA: /bi əˈsoʊʃieɪtɪd wɪð/\nVí dụ: The brand is associated with quality. — Thương hiệu gắn với chất lượng.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a8c9b623007ee75c",
      "deckId": "toeic-part-07",
      "front": "be intended to V / for Sth",
      "back": "được dự định để/ dành để làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /bi ɪnˈtendɪd tuː/\nVí dụ: This program is intended to improve skills. — Chương trình nhằm cải thiện kỹ năng.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fa827ba062353ff8",
      "deckId": "toeic-part-07",
      "front": "be invited to V / somewhere",
      "back": "được mời làm gì/ tới đâu",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /bi ɪnˈvaɪtɪd tuː/\nVí dụ: She was invited to attend the meeting. — Cô ấy được mời dự họp.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-05ecd1da641f5512",
      "deckId": "toeic-part-07",
      "front": "be forced to V",
      "back": "bị buộc phải làm gì",
      "note": "Từ loại / cấu trúc: cấu trúc\nIPA: /bi fɔːrst tuː/\nVí dụ: He was forced to cancel the project. — Anh ấy bị buộc phải hủy dự án.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9e9ef157670b0cfd",
      "deckId": "toeic-part-07",
      "front": "extensive",
      "back": "rộng lớn (về không gian/ or kiến thức)",
      "note": "Từ loại / cấu trúc: adj\nIPA: /ɪkˈstensɪv/\nVí dụ: The company has extensive experience. — Công ty có kinh nghiệm sâu rộng.\nNguồn: Toeic.pdf · Phần 07 · trang 39\nCũng xuất hiện: Toeic.pdf · Phần 18 · trang 117\nNghĩa/cách dùng bổ sung trong tài liệu: sâu rộng / rộng lớn",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-828febb7609afd5e",
      "deckId": "toeic-part-07",
      "front": "creative",
      "back": "đầy sáng tạo",
      "note": "IPA: /kriˈeɪtɪv/\nVí dụ: She has creative ideas. — Cô ấy có ý tưởng đầy sáng tạo.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-610d1d8aaee3fc7d",
      "deckId": "toeic-part-07",
      "front": "persuasive",
      "back": "đầy thuyết phục",
      "note": "IPA: /pərˈsweɪsɪv/\nVí dụ: He gave a persuasive presentation. — Anh ấy có bài thuyết trình đầy thuyết phục.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9d2f45fd706addb5",
      "deckId": "toeic-part-07",
      "front": "realistic",
      "back": "có tính thực tế",
      "note": "IPA: /ˌriːəˈlɪstɪk/\nVí dụ: The plan is realistic. — Kế hoạch có tính thực tế.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-093a169186a726bc",
      "deckId": "toeic-part-07",
      "front": "wealthy",
      "back": "giàu có/ thịnh vượng",
      "note": "IPA: /ˈwelθi/\nVí dụ: The company is wealthy. — Công ty rất giàu có.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9025b50887457ff4",
      "deckId": "toeic-part-07",
      "front": "costly",
      "back": "đắt đỏ",
      "note": "Cách diễn đạt liên quan: expensive\nIPA: /ˈkɔːstli/\nVí dụ: The equipment is costly. — Thiết bị đắt đỏ.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-18b263dcdea6a8a0",
      "deckId": "toeic-part-07",
      "front": "considerable",
      "back": "đáng kể",
      "note": "IPA: /kənˈsɪdərəbl/\nVí dụ: The project requires considerable effort. — Dự án cần nỗ lực đáng kể.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3576f2205122c758",
      "deckId": "toeic-part-07",
      "front": "favorable",
      "back": "thuận lợi",
      "note": "IPA: /ˈfeɪvərəbl/\nVí dụ: The results are favorable. — Kết quả thuận lợi.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1ff3a3c1830a1531",
      "deckId": "toeic-part-07",
      "front": "favorite",
      "back": "yêu thích",
      "note": "IPA: /ˈfeɪvərɪt/\nVí dụ: This is her favorite task. — Đây là nhiệm vụ yêu thích của cô ấy.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-52cb0c6abb02dced",
      "deckId": "toeic-part-07",
      "front": "quarterly",
      "back": "hàng quý",
      "note": "IPA: /ˈkwɔːrtərli/\nVí dụ: The company releases quarterly reports. — Công ty phát hành báo cáo quý.\nNguồn: Toeic.pdf · Phần 07 · trang 39",
      "tags": "TOEIC, Phần 07",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a093d3f5ecffec65",
      "deckId": "toeic-part-08",
      "front": "quickly",
      "back": "nhanh chóng",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈkwɪkli/\nVí dụ: The manager responded quickly to the complaint. — Quản lý phản hồi nhanh chóng về khiếu nại.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a436a528a8626cce",
      "deckId": "toeic-part-08",
      "front": "smartly",
      "back": "một cách lịch sự / chuyên nghiệp",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈsmɑːrtli/\nVí dụ: Employees were smartly dressed for the meeting. — Nhân viên ăn mặc lịch sự cho cuộc họp.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9cdc6c47aa193ae7",
      "deckId": "toeic-part-08",
      "front": "always",
      "back": "luôn luôn",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈɔːlweɪz/\nVí dụ: She always arrives on time. — Cô ấy luôn đến đúng giờ.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ceb1e2514a1f1b45",
      "deckId": "toeic-part-08",
      "front": "usually",
      "back": "thường xuyên ( = often / frequently)",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈjuːʒuəli/\nVí dụ: The office usually opens at 8 a.m. — Văn phòng thường mở cửa lúc 8 giờ sáng.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-28e5c066055aeb3d",
      "deckId": "toeic-part-08",
      "front": "sometimes",
      "back": "thỉnh thoảng (tần suất cao hơn occasionally)",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈsʌmtaɪmz/\nVí dụ: Employees sometimes work overtime. — Nhân viên thỉnh thoảng làm thêm giờ.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d8d0944f82b71168",
      "deckId": "toeic-part-08",
      "front": "occasionally",
      "back": "đôi khi/ lâu lâu mới (tần suất thấp hơn sometimes)",
      "note": "Từ loại / cấu trúc: adv\nIPA: /əˈkeɪʒənəli/\nVí dụ: The manager occasionally visits the branch office. — Quản lý đôi khi/ lâu lâu mới ghé chi nhánh.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6ee0e35f3aceacb4",
      "deckId": "toeic-part-08",
      "front": "rarely",
      "back": "hiếm khi",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈrerli/\nVí dụ: The system rarely has technical problems. — Hệ thống hiếm khi gặp sự cố kỹ thuật.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6497e4b3d7bed169",
      "deckId": "toeic-part-08",
      "front": "never",
      "back": "không bao giờ",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈnevər/\nVí dụ: He never misses deadlines. — Anh ấy không bao giờ trễ hạn.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-626c0884ac7ef99a",
      "deckId": "toeic-part-08",
      "front": "hardly",
      "back": "hầu như không",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈhɑːrdli/\nVí dụ: The company hardly receives complaints now. — Công ty hầu như không nhận khiếu nại nữa.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4c6a4839f83d20d2",
      "deckId": "toeic-part-08",
      "front": "very",
      "back": "rất ( = really: thực sự)",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈveri/\nVí dụ: The presentation was very persuasive. — Bài thuyết trình rất thuyết phục.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0680152892ac266d",
      "deckId": "toeic-part-08",
      "front": "extremely",
      "back": "cực kỳ",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ɪkˈstriːmli/\nVí dụ: The project is extremely important. — Dự án này cực kỳ quan trọng.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eb0343b30bd2d644",
      "deckId": "toeic-part-08",
      "front": "indoors",
      "back": "trong nhà",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˌɪnˈdɔːrz/\nVí dụ: The event will be held indoors due to the rain. — Sự kiện sẽ được tổ chức trong nhà do trời mưa.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bc722fdb1dad8025",
      "deckId": "toeic-part-08",
      "front": "outdoors",
      "back": "ngoài trời",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˌaʊtˈdɔːrz/\nVí dụ: Employees had lunch outdoors. — Nhân viên ăn trưa ngoài trời.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9dc08e4033827c93",
      "deckId": "toeic-part-08",
      "front": "forward",
      "back": "phía trước",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈfɔːrwərd/\nVí dụ: Please move forward in the line. — Vui lòng tiến lên phía trước trong hàng.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-47823b565d4a696e",
      "deckId": "toeic-part-08",
      "front": "backward",
      "back": "phía sau / đi lùi",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈbækwərd/\nVí dụ: Sales moved backward last quarter. — Doanh số đi xuống trong quý trước.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ab5db4901670272a",
      "deckId": "toeic-part-08",
      "front": "upstairs",
      "back": "tầng trên",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˌʌpˈsterz/\nVí dụ: The conference room is upstairs. — Phòng họp ở tầng trên.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8eeafca9de6477b8",
      "deckId": "toeic-part-08",
      "front": "downstairs",
      "back": "tầng dưới",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˌdaʊnˈsterz/\nVí dụ: The cafeteria is downstairs. — Nhà ăn ở tầng dưới.\nNguồn: Toeic.pdf · Phần 08 · trang 44",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fcec91509759ad99",
      "deckId": "toeic-part-08",
      "front": "here",
      "back": "ở đây",
      "note": "Từ loại / cấu trúc: adv\nIPA: /hɪr/\nVí dụ: Please sign your name here. — Vui lòng ký tên ở đây.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e244f187f696561d",
      "deckId": "toeic-part-08",
      "front": "there",
      "back": "ở đó / ở kia",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ðer/\nVí dụ: The manager is waiting there. — Quản lý đang chờ ở đó.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-71ed8bd8993d761c",
      "deckId": "toeic-part-08",
      "front": "nearby",
      "back": "gần đây / ở gần",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˌnɪrˈbaɪ/\nVí dụ: There is a bank nearby. — Có một ngân hàng ở gần đây.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-11c209b437262b61",
      "deckId": "toeic-part-08",
      "front": "everywhere",
      "back": "khắp mọi nơi",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈevriwer/\nVí dụ: Advertisements were displayed everywhere. — Quảng cáo được trưng bày khắp nơi.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dc0fff9075b9bd94",
      "deckId": "toeic-part-08",
      "front": "anywhere",
      "back": "bất cứ nơi đâu",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈeniwer/\nVí dụ: You can sit anywhere in the room. — Bạn có thể ngồi bất cứ đâu trong phòng.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-92b6359c721fcf6f",
      "deckId": "toeic-part-08",
      "front": "somewhere",
      "back": "đâu đó/ một nơi nào đó",
      "note": "Từ loại / cấu trúc: adv\nIPA: /ˈsʌmwer/\nVí dụ: I left the documents somewhere in the office. — Tôi để tài liệu đâu đó trong văn phòng.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4240e31b6a90fc54",
      "deckId": "toeic-part-08",
      "front": "overseas",
      "back": "ở nước ngoài",
      "note": "Cách diễn đạt trong tài liệu: overseas / abroad\nTừ loại / cấu trúc: adv\nIPA: /ˌoʊvərˈsiːz/ /əˈbrɔːd/\nVí dụ: She plans to study abroad next year. — Cô ấy dự định du học nước ngoài vào năm sau.\nNguồn: Toeic.pdf · Phần 08 · trang 45",
      "tags": "TOEIC, Phần 08",
      "acceptedEnglish": "abroad"
    },
    {
      "id": "toeic-47951833ecf62117",
      "deckId": "toeic-part-09",
      "front": "however",
      "back": "tuy nhiên",
      "note": "Cách diễn đạt trong tài liệu: however / nevertheless\nTừ loại / cấu trúc: adv\nIPA: /haʊˈevər/ /ˌnevərðəˈles/\nVí dụ: The product is expensive; however, many customers buy it. — Sản phẩm đắt; tuy nhiên, nhiều khách hàng vẫn mua.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": "nevertheless"
    },
    {
      "id": "toeic-51cc8d7bc62f15c2",
      "deckId": "toeic-part-09",
      "front": "besides / in addition to V.ing",
      "back": "ngoài ra/ bên cạnh việc...",
      "note": "Từ loại / cấu trúc: adv\nIPA: /bɪˈsaɪdz/ /ɪn əˈdɪʃn/\nVí dụ: Besides improving service, the company reduced costs. — Ngoài việc cải thiện dịch vụ, công ty còn giảm chi phí.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-215695de89b14c60",
      "deckId": "toeic-part-09",
      "front": "moreover",
      "back": "hơn nữa",
      "note": "Từ loại / cấu trúc: adv\nIPA: /mɔːrˈoʊvər/\nVí dụ: The software is efficient; moreover, it is easy to use. — Phần mềm hiệu quả; hơn nữa, nó dễ sử dụng.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bae0db182974fd46",
      "deckId": "toeic-part-09",
      "front": "therefore",
      "back": "vì thế nên",
      "note": "Cách diễn đạt trong tài liệu: therefore / thus\nTừ loại / cấu trúc: adv\nIPA: /ˈðerfɔːr/ /ðʌs/\nVí dụ: The company reduced costs; therefore, profits rose. — Công ty giảm chi phí; vì thế lợi nhuận tăng.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": "thus"
    },
    {
      "id": "toeic-59f7a3dd09de1e02",
      "deckId": "toeic-part-09",
      "front": "recently",
      "back": "gần đây",
      "note": "Cách diễn đạt trong tài liệu: recently / lately\nTừ loại / cấu trúc: adv\nIPA: /ˈriːsntli/ /ˈleɪtli/\nVí dụ: The company has recently hired new staff. — Công ty gần đây đã tuyển nhân viên mới.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": "lately"
    },
    {
      "id": "toeic-089001a35679a33e",
      "deckId": "toeic-part-09",
      "front": "late",
      "back": "muộn",
      "note": "Trái nghĩa: early\nTừ loại / cấu trúc: adv/adj\nIPA: /leɪt/ /ˈɜːrli/\nVí dụ: He arrived late for the meeting. — Anh ấy đến cuộc họp muộn.\nNguồn: Toeic.pdf · Phần 09 · trang 50\nCũng xuất hiện: Toeic.pdf · Phần 11 · trang 65\nNghĩa/cách dùng bổ sung trong tài liệu: bị trễ / chậm tiến độ",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": "behind schedule"
    },
    {
      "id": "toeic-5e1e2bcac305958b",
      "deckId": "toeic-part-09",
      "front": "latest",
      "back": "mới nhất",
      "note": "Từ loại / cấu trúc: adj\nIPA: /ˈleɪtɪst/\nVí dụ: Please read the latest report. — Vui lòng đọc báo cáo mới nhất.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ed5465b9220df9ce",
      "deckId": "toeic-part-09",
      "front": "hard",
      "back": "khó khăn/ chăm chỉ",
      "note": "Từ loại / cấu trúc: adv/adj\nIPA: /hɑːrd/\nVí dụ: It’s hard to complete the task on time. — Thật khó để hoàn thành nhiệm vụ đúng hạn.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9cf96f37edbf0d5e",
      "deckId": "toeic-part-09",
      "front": "work hard",
      "back": "làm việc chăm chỉ",
      "note": "Từ loại / cấu trúc: collocati on\nIPA: /wɜːrk hɑːrd/\nVí dụ: Employees must work hard to meet deadlines. — Nhân viên phải làm việc chăm chỉ để kịp hạn.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6ef7c9b15ecdd690",
      "deckId": "toeic-part-09",
      "front": "high",
      "back": "cao",
      "note": "Từ loại / cấu trúc: adj/adv\nIPA: /haɪ/\nVí dụ: The building is very high. — Tòa nhà rất cao.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cf6bc0b9ccffbdf9",
      "deckId": "toeic-part-09",
      "front": "highly recommended",
      "back": "rất được khuyến khích",
      "note": "Từ loại / cấu trúc: collocati on\nIPA: /ˈhaɪli ˌrekəˈmendɪd/\nVí dụ: This course is highly recommended for beginners. — Khóa học này rất được khuyến khích cho người mới.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4a754148b88a68e1",
      "deckId": "toeic-part-09",
      "front": "soon",
      "back": "sớm",
      "note": "Từ loại / cấu trúc: adj/adv\nIPA: /suːn/\nVí dụ: The meeting will begin soon. — Cuộc họp sẽ sớm bắt đầu.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1c050e3927514982",
      "deckId": "toeic-part-09",
      "front": "at",
      "back": "tại địa điểm nhỏ",
      "note": "Cách dùng: (+địa điểm nhỏ)\nTừ loại / cấu trúc: prep\nIPA: /æt/\nVí dụ: She is waiting at the bus stop. — Cô ấy đang chờ tại trạm xe buýt.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-255299df64cea8e4",
      "deckId": "toeic-part-09",
      "front": "at",
      "back": "vào lúc mấy giờ",
      "note": "Cách dùng: (+ giờ)\nTừ loại / cấu trúc: prep\nIPA: /æt/\nVí dụ: The meeting starts at 9 a.m. — Cuộc họp bắt đầu lúc 9 giờ sáng.\nNguồn: Toeic.pdf · Phần 09 · trang 50",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-37245cfdda385a5b",
      "deckId": "toeic-part-09",
      "front": "on",
      "back": "vào ngày nào",
      "note": "Cách dùng: (+ ngày)\nTừ loại / cấu trúc: prep\nIPA: /ɑːn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e412a763a541e7d4",
      "deckId": "toeic-part-09",
      "front": "on",
      "back": "ở trên",
      "note": "Cách dùng: (+ bề mặt)\nTừ loại / cấu trúc: prep\nIPA: /ɑːn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-de0c56b800f08e04",
      "deckId": "toeic-part-09",
      "front": "on",
      "back": "về cái gì",
      "note": "Cách diễn đạt liên quan: about = over\nTừ loại / cấu trúc: prep\nIPA: /ɑːn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-34a3ec2ac2ba8988",
      "deckId": "toeic-part-09",
      "front": "in",
      "back": "vào tháng/năm/mùa",
      "note": "Cách dùng: (+ năm/ tháng/ mùa)\nTừ loại / cấu trúc: prep\nIPA: /ɪn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fd77b5e4e6eb9b95",
      "deckId": "toeic-part-09",
      "front": "in",
      "back": "tại địa điểm lớn",
      "note": "Cách dùng: (+ địa điểm lớn)\nTừ loại / cấu trúc: prep\nIPA: /ɪn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f5bd7139f6a89be8",
      "deckId": "toeic-part-09",
      "front": "in",
      "back": "trong / trong lĩnh vực",
      "note": "Cách dùng: (+ nơi/ + lĩnh vực)\nTừ loại / cấu trúc: prep\nIPA: /ɪn/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d767748a603799c8",
      "deckId": "toeic-part-09",
      "front": "under",
      "back": "ở dưới",
      "note": "Từ loại / cấu trúc: prep\nIPA: /ˈʌndər/\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-106b086224a4d945",
      "deckId": "toeic-part-09",
      "front": "inside",
      "back": "ở phía trong",
      "note": "Từ loại / cấu trúc: adv/prep\nIPA: /ˌɪnˈsaɪd/\nVí dụ: Please wait inside the building. — Vui lòng chờ bên trong tòa nhà.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-762069bc07a6e1b5",
      "deckId": "toeic-part-09",
      "front": "out",
      "back": "ở ngoài",
      "note": "Từ loại / cấu trúc: adv\nIPA: /aʊt/\nVí dụ: The manager is out now. — Quản lý hiện đang ở ngoài.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-31207a2065f46a5b",
      "deckId": "toeic-part-09",
      "front": "outside",
      "back": "ở phía ngoài",
      "note": "Từ loại / cấu trúc: adv/prep\nIPA: /ˌaʊtˈsaɪd/\nVí dụ: Several customers are waiting outside the store. — Một vài khách hàng đang chờ bên ngoài cửa hàng.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7ea2bb303423c0e8",
      "deckId": "toeic-part-09",
      "front": "between A and B",
      "back": "ở giữa A và B",
      "note": "Từ loại / cấu trúc: prep\nIPA: /bɪˈtwiːn/\nVí dụ: The bank is between the hotel and the station. — Ngân hàng nằm giữa khách sạn và nhà ga.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-766c1d13a3e06c4d",
      "deckId": "toeic-part-09",
      "front": "among",
      "back": "ở giữa nhiều người/vật",
      "note": "Từ loại / cấu trúc: prep\nIPA: /əˈmʌŋ/\nVí dụ: She sat among the guests. — Cô ấy ngồi giữa các vị khách.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5bcaffed4d27f7b2",
      "deckId": "toeic-part-09",
      "front": "beside",
      "back": "bên cạnh",
      "note": "Cách diễn đạt trong tài liệu: beside / next to / by\nTừ loại / cấu trúc: prep\nIPA: /bɪˈsaɪd/ /nekst tuː/ /baɪ/\nVí dụ: The printer is beside the computer. — Máy in ở bên cạnh máy tính.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": "next to\nby"
    },
    {
      "id": "toeic-deb538b50cb6318b",
      "deckId": "toeic-part-09",
      "front": "across",
      "back": "đối diện / băng qua",
      "note": "Từ loại / cấu trúc: prep/adv\nIPA: /əˈkrɔːs/\nVí dụ: The pharmacy is across the street. — Nhà thuốc ở đối diện / phía bên kia con phố.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-46ba34770bccfde7",
      "deckId": "toeic-part-09",
      "front": "near",
      "back": "gần",
      "note": "Trái nghĩa: far\nTừ loại / cấu trúc: prep/adj/adv\nIPA: /nɪr/ /fɑːr/\nVí dụ: The station is near the office. — Nhà ga ở gần văn phòng.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-60e92eddecae65c5",
      "deckId": "toeic-part-09",
      "front": "like",
      "back": "thích",
      "note": "Từ loại / cấu trúc: v\nIPA: /laɪk/\nVí dụ: Customers like the new design. — Khách hàng thích thiết kế mới.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4de14e69ff62722f",
      "deckId": "toeic-part-09",
      "front": "be like",
      "back": "giống như",
      "note": "Từ loại / cấu trúc: be + giới từ\nIPA: /bi laɪk/\nVí dụ: Tom is like his father. — Tom giống bố anh ấy.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bd704c9448251006",
      "deckId": "toeic-part-09",
      "front": "open",
      "back": "mở",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈoʊpən/\nVí dụ: The store opens at 8 a.m. — Cửa hàng mở lúc 8 giờ sáng.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3be5488d95331243",
      "deckId": "toeic-part-09",
      "front": "open",
      "back": "đang mở",
      "note": "Từ loại / cấu trúc: adj\nIPA: /ˈoʊpən/\nVí dụ: The restaurant is open now. — Nhà hàng hiện đang mở cửa.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5c0112be0f626b7e",
      "deckId": "toeic-part-09",
      "front": "close",
      "back": "đóng",
      "note": "Từ loại / cấu trúc: v\nIPA: /kloʊz/\nVí dụ: The office closes at 6 p.m. — Văn phòng đóng cửa lúc 6 giờ chiều.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b7af5b0465e4e1da",
      "deckId": "toeic-part-09",
      "front": "close",
      "back": "gần",
      "note": "Cách diễn đạt liên quan: near\nTừ loại / cấu trúc: adj\nIPA: /kloʊs/\nVí dụ: The hotel is close to the airport. — Khách sạn ở gần sân bay.\nNguồn: Toeic.pdf · Phần 09 · trang 51",
      "tags": "TOEIC, Phần 09",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6b5a3ded016ab782",
      "deckId": "toeic-part-10",
      "front": "since",
      "back": "kể từ khi",
      "note": "Từ loại / cấu trúc: conj/prep\nIPA: /sɪns/\nVí dụ: She has worked here since 2022. — Cô ấy đã làm việc ở đây kể từ năm 2022.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-074e383d19f94638",
      "deckId": "toeic-part-10",
      "front": "as of tomorrow",
      "back": "bắt đầu từ ngày mai",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /æz əv təˈmɑːroʊ/\nVí dụ: As of tomorrow, the office will open earlier. — Bắt đầu từ ngày mai, văn phòng sẽ mở sớm hơn.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-76678e40cf8bdb8a",
      "deckId": "toeic-part-10",
      "front": "during",
      "back": "trong suốt",
      "note": "Từ loại / cấu trúc: prep\nIPA: /ˈdʊrɪŋ/\nVí dụ: Please remain quiet during the meeting. — Vui lòng giữ im lặng trong suốt cuộc họp.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-de69c28ea3f513b1",
      "deckId": "toeic-part-10",
      "front": "until further notice",
      "back": "cho đến khi có thông báo tiếp theo",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /ənˈtɪl ˈfɜːrðər ˈnoʊtɪs/\nVí dụ: The store will be closed until further notice. — Cửa hàng sẽ đóng cửa cho đến khi có thông báo tiếp theo.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0cc65a4d20605303",
      "deckId": "toeic-part-10",
      "front": "until tomorrow",
      "back": "cho đến ngày mai",
      "note": "IPA: /ənˈtɪl təˈmɑːroʊ/\nVí dụ: The report deadline is extended until tomorrow. — Hạn nộp báo cáo được gia hạn đến ngày mai.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c9fddba62d6b3db9",
      "deckId": "toeic-part-10",
      "front": "shortly after",
      "back": "ngay sau khi",
      "note": "Từ loại / cấu trúc: conj phrase\nIPA: /ˈʃɔːrtli ˈæftər/\nVí dụ: Shortly after the meeting, the manager sent an email. — Ngay sau cuộc họp, quản lý đã gửi email.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cc40850ff6e9c882",
      "deckId": "toeic-part-10",
      "front": "not until",
      "back": "mãi cho đến khi",
      "note": "IPA: /nɑːt ənˈtɪl/\nVí dụ: The office will not open until 9 a.m. — Văn phòng sẽ mãi đến tận 9 giờ mới mở cửa.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9f1c64aaad68d739",
      "deckId": "toeic-part-10",
      "front": "until after",
      "back": "cho đến sau khi",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /ənˈtɪl ˈæftər/\nVí dụ: We cannot decide until after the meeting. — Chúng tôi chưa thể quyết định cho đến sau cuộc họp.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-959be42f385efb54",
      "deckId": "toeic-part-10",
      "front": "as soon as",
      "back": "ngay khi",
      "note": "Từ loại / cấu trúc: conj\nIPA: /æz suːn æz/\nVí dụ: Please call me as soon as you arrive. — Hãy gọi cho tôi ngay khi bạn đến nơi.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-15eaa75240aed625",
      "deckId": "toeic-part-10",
      "front": "when",
      "back": "khi",
      "note": "IPA: /wen/\nVí dụ: Please turn off the lights when you leave. — Vui lòng tắt đèn khi bạn rời đi.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-07a8750738828ffd",
      "deckId": "toeic-part-10",
      "front": "while",
      "back": "trong khi",
      "note": "IPA: /waɪl/\nVí dụ: She listened carefully while the manager spoke. — Cô ấy lắng nghe cẩn thận trong khi quản lý phát biểu.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-200651a8b2d5912f",
      "deckId": "toeic-part-10",
      "front": "once",
      "back": "một khi",
      "note": "IPA: /wʌns/\nVí dụ: Once the payment is confirmed, we will ship the product. — Một khi thanh toán được xác nhận, chúng tôi sẽ gửi hàng.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f32b971bbd1e2874",
      "deckId": "toeic-part-10",
      "front": "along the river",
      "back": "dọc theo con sông",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /əˈlɔːŋ ðə ˈrɪvər/\nVí dụ: Many restaurants are located along the river. — Nhiều nhà hàng nằm dọc theo con sông.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bef6e0171af57050",
      "deckId": "toeic-part-10",
      "front": "across the street",
      "back": "đối diện bên kia đường",
      "note": "IPA: /əˈkrɔːs ðə striːt/\nVí dụ: The bank is across the street from the hotel. — Ngân hàng ở đối diện bên kia đường so với khách sạn.\nNguồn: Toeic.pdf · Phần 10 · trang 57",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d9f62c2ad0ad79d0",
      "deckId": "toeic-part-10",
      "front": "opposite",
      "back": "đối diện nhau",
      "note": "Cách diễn đạt liên quan: across from each other\nTừ loại / cấu trúc: prep/adv\nIPA: /ˈɑːpəzɪt/\nVí dụ: The two managers sat opposite each other. — Hai quản lý ngồi đối diện nhau.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9533170f99bcbec2",
      "deckId": "toeic-part-10",
      "front": "throughout the country",
      "back": "trên khắp đất nước",
      "note": "Cách diễn đạt liên quan: across the country\nTừ loại / cấu trúc: phrase\nIPA: /θruːˈaʊt ðə ˈkʌntri/\nVí dụ: The company has branches throughout the country. — Công ty có chi nhánh trên khắp đất nước.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c043fbb9fbb61759",
      "deckId": "toeic-part-10",
      "front": "throughout the neighbourhood",
      "back": "khắp khu phố",
      "note": "IPA: /θruːˈaʊt ðə ˈneɪbərhʊd/\nVí dụ: Flyers were distributed throughout the neighbourhood. — Tờ rơi được phát khắp khu dân cư.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6c9e281b522154b0",
      "deckId": "toeic-part-10",
      "front": "due to",
      "back": "do / bởi vì",
      "note": "Cách diễn đạt trong tài liệu: due to / owing to\nTừ loại / cấu trúc: prep phrase\nIPA: /duː tuː/ /ˈoʊɪŋ tuː/\nVí dụ: The flight was delayed due to bad weather. — Chuyến bay bị hoãn do thời tiết xấu.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": "owing to"
    },
    {
      "id": "toeic-a2c8bc5a8e53f435",
      "deckId": "toeic-part-10",
      "front": "instead of",
      "back": "thay vì",
      "note": "Từ loại / cấu trúc: prep\nIPA: /ɪnˈsted əv/\nVí dụ: Please call me instead of sending an email. — Hãy gọi cho tôi thay vì gửi email.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6a9733481118f8f0",
      "deckId": "toeic-part-10",
      "front": "lead to",
      "back": "dẫn đến",
      "note": "Từ loại / cấu trúc: v phrase\nIPA: /liːd tuː/\nVí dụ: Poor communication can lead to mistakes. — Giao tiếp kém có thể dẫn đến sai sót.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-32b140c6ac8ebff5",
      "deckId": "toeic-part-10",
      "front": "result from",
      "back": "bắt nguồn từ",
      "note": "IPA: /rɪˈzʌlt frəm/\nVí dụ: The problem resulted from a technical error. — Vấn đề bắt nguồn từ lỗi kỹ thuật.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fa62c38adf561573",
      "deckId": "toeic-part-10",
      "front": "in order to + Verb",
      "back": "để / nhằm mục đích",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /ɪn ˈɔːrdər tuː/\nVí dụ: The company hired more staff in order to improve service. — Công ty tuyển thêm nhân viên để cải thiện dịch vụ.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-30184c0778a418e6",
      "deckId": "toeic-part-10",
      "front": "too ... to + Verb",
      "back": "quá ... để làm gì",
      "note": "Từ loại / cấu trúc: structure\nIPA: /tuː ... tuː/\nVí dụ: The box is too heavy to carry. — Cái hộp quá nặng để mang/ vác/ bê.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-793a2278ee787ba1",
      "deckId": "toeic-part-10",
      "front": "enough ... to + Verb",
      "back": "đủ ... để làm gì",
      "note": "IPA: /ɪˈnʌf ... tuː/\nVí dụ: She is experienced enough to manage the project. — Cô ấy đủ kinh nghiệm để quản lý dự án.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d097f5cd714e2b1e",
      "deckId": "toeic-part-10",
      "front": "so ... that + Clause",
      "back": "quá ... đến nỗi",
      "note": "IPA: /soʊ ... ðæt/\nVí dụ: The presentation was so interesting that everyone listened carefully. — Bài thuyết trình quá thú vị đến nỗi mọi người đều lắng nghe chăm chú.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6dbefb4fe02322df",
      "deckId": "toeic-part-10",
      "front": "despite",
      "back": "mặc dù",
      "note": "Cách diễn đạt trong tài liệu: despite / in spite of\nTừ loại / cấu trúc: prep\nIPA: /dɪˈspaɪt/ /ɪn spaɪt əv/\nVí dụ: Despite the rain, the event continued. — Mặc dù trời mưa, sự kiện vẫn tiếp tục.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": "in spite of"
    },
    {
      "id": "toeic-2b7c714bdbb0449f",
      "deckId": "toeic-part-10",
      "front": "as a result",
      "back": "kết quả là",
      "note": "Từ loại / cấu trúc: conj phrase\nIPA: /æz ə rɪˈzʌlt/\nVí dụ: The store offered large discounts. As a result, sales increased. — Cửa hàng cung cấp những chiết khấu lớn. Kết quả là, doanh số tăng.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-09ad4653b3b7e94e",
      "deckId": "toeic-part-10",
      "front": "because of",
      "back": "bởi vì",
      "note": "Từ loại / cấu trúc: prep phrase\nIPA: /bɪˈkɔːz əv/\nVí dụ: The meeting was canceled because of the storm. — Cuộc họp bị hủy vì cơn bão.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c62bc89b2ac284fa",
      "deckId": "toeic-part-10",
      "front": "as long as",
      "back": "miễn là",
      "note": "Cách diễn đạt trong tài liệu: as long as / so long as / provided that / providing that\nTừ loại / cấu trúc: conj phrase\nIPA: /æz lɔːŋ æz/\nVí dụ: You may leave early as long as you finish your work. — Bạn có thể về sớm miễn là bạn hoàn thành công việc.\nNguồn: Toeic.pdf · Phần 10 · trang 58",
      "tags": "TOEIC, Phần 10",
      "acceptedEnglish": "so long as\nprovided that\nproviding that"
    },
    {
      "id": "toeic-7437b1f4744ebaca",
      "deckId": "toeic-part-11",
      "front": "prior to",
      "back": "trước khi",
      "note": "Cách diễn đạt trong tài liệu: prior to / before\nTừ loại / cấu trúc: prep\nIPA: /ˈpraɪər tuː/\nVí dụ: Please submit the report prior to the meeting. — Vui lòng nộp báo cáo trước cuộc họp.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "before"
    },
    {
      "id": "toeic-9a2ea65b8be0d086",
      "deckId": "toeic-part-11",
      "front": "considering",
      "back": "xét đến / xét về",
      "note": "Từ loại / cấu trúc: prep/conj\nIPA: /kənˈsɪdərɪŋ/\nVí dụ: Considering his experience, he is suitable for the position. — Xét về kinh nghiệm, anh ấy phù hợp với vị trí này.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a9bbc0222075beca",
      "deckId": "toeic-part-11",
      "front": "though",
      "back": "mặc dù",
      "note": "Cách diễn đạt trong tài liệu: though / although / even though\nTừ loại / cấu trúc: conj\nIPA: /ðoʊ/ /ɔːlˈðoʊ/ /ˈiːvən ðoʊ/\nVí dụ: Although the product is expensive, many customers buy it. — Mặc dù sản phẩm đắt, nhiều khách hàng vẫn mua.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "although\neven though"
    },
    {
      "id": "toeic-a97541517d61b2f6",
      "deckId": "toeic-part-11",
      "front": "whereas",
      "back": "trong khi đó / trái lại",
      "note": "Từ loại / cấu trúc: conj\nIPA: /werˈæz/\nVí dụ: Sales increased this year, whereas profits decreased. — Doanh số tăng năm nay, trong khi lợi nhuận giảm.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8e48aec363763843",
      "deckId": "toeic-part-11",
      "front": "otherwise",
      "back": "nếu không thì",
      "note": "Từ loại / cấu trúc: adv/conj\nIPA: /ˈʌðərwaɪz/\nVí dụ: Please leave now; otherwise, you will be late. — Hãy rời đi ngay; nếu không thì bạn sẽ bị muộn.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d96a25a5763e199a",
      "deckId": "toeic-part-11",
      "front": "regardless of",
      "back": "bất kể/ bất chấp/ mặc dù",
      "note": "Cách diễn đạt trong tài liệu: regardless of / despite / in spite of\nTừ loại / cấu trúc: prep\nIPA: /rɪˈɡɑːrdləs əv/ /dɪˈspaɪt/ /ɪn spaɪt əv/\nVí dụ: Despite the rain, the event continued. — Bất chấp cơn mưa (mặc dù trời mưa), sự kiện vẫn tiếp tục.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "despite\nin spite of"
    },
    {
      "id": "toeic-d5201236a8320664",
      "deckId": "toeic-part-11",
      "front": "provided that",
      "back": "miễn là / với điều kiện là",
      "note": "Cách diễn đạt trong tài liệu: provided that / providing that / so long as / as long as\nTừ loại / cấu trúc: conj\nIPA: /prəˈvaɪdɪd ðæt/\nVí dụ: You may leave early as long as you finish your work. — Bạn có thể về sớm miễn là bạn hoàn thành công việc.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "providing that\nso long as\nas long as"
    },
    {
      "id": "toeic-ab6b7abe5e492f9b",
      "deckId": "toeic-part-11",
      "front": "so that",
      "back": "để mà / nhằm mục đích là",
      "note": "Cách diễn đạt trong tài liệu: so that / in order that\nTừ loại / cấu trúc: conj\nIPA: /soʊ ðæt/ /ɪn ˈɔːrdər ðæt/\nVí dụ: The company hired more staff so that customer service could improve. — Công ty tuyển thêm nhân viên để dịch vụ khách hàng có thể được cải thiện.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "in order that"
    },
    {
      "id": "toeic-3509fd899235fb8b",
      "deckId": "toeic-part-11",
      "front": "whether",
      "back": "liệu có ... hay không",
      "note": "Từ loại / cấu trúc: conj\nIPA: /ˈweðər/\nVí dụ: They are discussing whether to invest in the project. — Họ đang thảo luận liệu có nên đầu tư vào dự án hay không.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3406e25d5b5a76d8",
      "deckId": "toeic-part-11",
      "front": "as well as",
      "back": "cũng như / vừa ... vừa ...",
      "note": "Từ loại / cấu trúc: conj\nIPA: /æz wel æz/\nVí dụ: She is friendly as well as professional. — Cô ấy vừa thân thiện vừa chuyên nghiệp.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-79966b0f06252d9f",
      "deckId": "toeic-part-11",
      "front": "no sooner ... than ...",
      "back": "vừa mới ... thì ...",
      "note": "Từ loại / cấu trúc: structure\nIPA: /noʊ ˈsuːnər ... ðæn/\nVí dụ: No sooner had the meeting ended than the manager left. — Cuộc họp vừa mới kết thúc thì người quản lý rời đi.\nNguồn: Toeic.pdf · Phần 11 · trang 64",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-21606b5837ee4917",
      "deckId": "toeic-part-11",
      "front": "completion",
      "back": "sự hoàn thành",
      "note": "IPA: /kəmˈpliːʃn/\nVí dụ: We celebrated the completion of the new office. — Chúng tôi đã ăn mừng việc hoàn thành văn phòng mới.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3cc610240ec72ccf",
      "deckId": "toeic-part-11",
      "front": "discussion",
      "back": "cuộc thảo luận",
      "note": "IPA: /dɪˈskʌʃn/\nVí dụ: The discussion lasted for two hours. — Cuộc thảo luận kéo dài hai giờ.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f9b21c4bda58a631",
      "deckId": "toeic-part-11",
      "front": "investment",
      "back": "sự đầu tư",
      "note": "IPA: /ɪnˈvestmənt/\nVí dụ: The company made a large investment in technology. — Công ty đã đầu tư lớn vào công nghệ.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-244210e48437b655",
      "deckId": "toeic-part-11",
      "front": "project",
      "back": "dự án",
      "note": "IPA: /ˈprɑːdʒekt/\nVí dụ: The project will start next month. — Dự án sẽ bắt đầu vào tháng tới.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6ee4a469cd4e9105",
      "deckId": "toeic-part-11",
      "front": "manager",
      "back": "quản lý",
      "note": "IPA: /ˈmænɪdʒər/\nVí dụ: The manager approved the proposal. — Quản lý đã phê duyệt đề xuất.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c5f88e747d24a44c",
      "deckId": "toeic-part-11",
      "front": "responsibility",
      "back": "trách nhiệm",
      "note": "IPA: /rɪˌspɑːnsəˈbɪləti/\nVí dụ: Safety is everyone’s responsibility. — An toàn là trách nhiệm của mọi người.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-596d40a4ed24c02a",
      "deckId": "toeic-part-11",
      "front": "condition",
      "back": "điều kiện / tình trạng",
      "note": "IPA: /kənˈdɪʃn/\nVí dụ: The equipment is still in good condition. — Thiết bị vẫn ở trong tình trạng tốt.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d826cbe872992ef8",
      "deckId": "toeic-part-11",
      "front": "make a mistake",
      "back": "mắc lỗi",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /meɪk ə mɪˈsteɪk/\nVí dụ: Employees sometimes make mistakes under pressure. — Nhân viên đôi khi mắc lỗi khi chịu áp lực.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9f28a042b28f31f5",
      "deckId": "toeic-part-11",
      "front": "leave for",
      "back": "khởi hành đến / rời đi để đến đâu",
      "note": "Từ loại / cấu trúc: v phrase\nIPA: /liːv fɔːr/\nVí dụ: She will leave for Singapore tomorrow. — Cô ấy sẽ khởi hành đến Singapore vào ngày mai.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d98927794af5b99e",
      "deckId": "toeic-part-11",
      "front": "result in",
      "back": "dẫn đến",
      "note": "Cách diễn đạt trong tài liệu: result in / lead to\nTừ loại / cấu trúc: v phrase\nIPA: /rɪˈzʌlt ɪn/ /liːd tuː/\nVí dụ: Poor planning can result in delays. — Lập kế hoạch kém có thể dẫn đến chậm trễ.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "lead to"
    },
    {
      "id": "toeic-db04549cbbec61a3",
      "deckId": "toeic-part-11",
      "front": "additionally",
      "back": "ngoài ra / thêm nữa",
      "note": "Cách diễn đạt trong tài liệu: additionally / in addition / besides / moreover\nTừ loại / cấu trúc: adv/conj\nIPA: /əˈdɪʃənəli/\nVí dụ: Additionally, all employees receive free training. — Ngoài ra, tất cả nhân viên đều được đào tạo miễn phí.\nNguồn: Toeic.pdf · Phần 11 · trang 65",
      "tags": "TOEIC, Phần 11",
      "acceptedEnglish": "in addition\nbesides\nmoreover"
    },
    {
      "id": "toeic-935a1e5ecc763741",
      "deckId": "toeic-part-12",
      "front": "require Sb to V",
      "back": "yêu cầu ai làm gì (chính thức)",
      "note": "IPA: /rɪˈkwaɪər/\nVí dụ: The job requires employees to work overtime. — Công việc yêu cầu nhân viên làm thêm giờ.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ca2ec6262526647e",
      "deckId": "toeic-part-12",
      "front": "command Sb to V",
      "back": "ra lệnh (mức độ mạnh)",
      "note": "IPA: /kəˈmænd/\nVí dụ: The officer commanded the team to move. — Sĩ quan ra lệnh đội di chuyển.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-829de4bf966a972f",
      "deckId": "toeic-part-12",
      "front": "order Sb to V",
      "back": "ra lệnh (mức độ vừa)",
      "note": "IPA: /ˈɔːrdər/\nVí dụ: The boss ordered him to finish the task. — Sếp ra lệnh anh ấy hoàn thành nhiệm vụ.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9b7e2be32f60747f",
      "deckId": "toeic-part-12",
      "front": "urge Sb to V",
      "back": "thúc giục ai làm gì",
      "note": "IPA: /ɜːrdʒ/\nVí dụ: The company urged staff to improve productivity. — Công ty thúc giục nhân viên nâng cao năng suất.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-139bd7c5827749da",
      "deckId": "toeic-part-12",
      "front": "request Sth",
      "back": "yêu cầu việc gì (lịch sự)",
      "note": "IPA: /rɪˈkwest/\nVí dụ: We requested a copy of the contract — Chúng tôi đã yêu cầu một bản sao của hợp đồng\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-acde393b064f4438",
      "deckId": "toeic-part-12",
      "front": "insist on Sth / V-ing",
      "back": "khăng khăng / nài nỉ việc gì",
      "note": "IPA: /ɪnˈsɪst/\nVí dụ: He insisted on checking the data again. — Anh ấy khăng khăng kiểm tra lại dữ liệu.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ba8339a439e8c4ae",
      "deckId": "toeic-part-12",
      "front": "demand Sth",
      "back": "đòi hỏi",
      "note": "IPA: /dɪˈmænd/\nVí dụ: Customers demand better service. — Khách hàng đòi hỏi dịch vụ tốt hơn.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f3324a47b3bc9765",
      "deckId": "toeic-part-12",
      "front": "suggest Sth/ V-ing",
      "back": "gợi ý việc gì",
      "note": "IPA: /səˈdʒest/\nVí dụ: He suggested conducting a survey. — Anh ấy gợi ý tiến hành khảo sát.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c87e9cabd234269e",
      "deckId": "toeic-part-12",
      "front": "recommend Sth/ V-ing",
      "back": "giới thiệu / khuyên dùng cái gì",
      "note": "IPA: /ˌrekəˈmend/\nVí dụ: She recommended using this software. — Cô ấy giới thiệu/ khuyên dùng phần mềm này.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2f2fc7f2e9ce13b0",
      "deckId": "toeic-part-12",
      "front": "ask",
      "back": "yêu cầu / nhờ ai làm gì (thân mật)",
      "note": "Ví dụ: The manager asked that she attend the meeting. — Quản lý yêu cầu cô ấy tham dự cuộc họp.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c4d0cf241a1bfa1c",
      "deckId": "toeic-part-12",
      "front": "require",
      "back": "yêu cầu ai làm gì (chính thức)",
      "note": "Ví dụ: The job requires that employees work overtime. — Công việc yêu cầu nhân viên làm thêm giờ.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5d347fd948b66308",
      "deckId": "toeic-part-12",
      "front": "command",
      "back": "ra lệnh (mức độ mạnh)",
      "note": "Ví dụ: The officer commanded that the soldiers move forward. — Sĩ quan ra lệnh binh lính tiến lên.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3eeb7e96e59ce40f",
      "deckId": "toeic-part-12",
      "front": "order",
      "back": "ra lệnh (mức độ vừa)",
      "note": "Ví dụ: The boss ordered that the task be completed immediately. — Sếp ra lệnh nhiệm vụ phải được hoàn thành ngay.\nNguồn: Toeic.pdf · Phần 12 · trang 71",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f7ecefc770b921cd",
      "deckId": "toeic-part-12",
      "front": "urge",
      "back": "thúc giục ai làm gì",
      "note": "Ví dụ: The company urged that employees save energy. — Công ty thúc giục nhân viên tiết kiệm năng lượng.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1f58b9145b24d108",
      "deckId": "toeic-part-12",
      "front": "request",
      "back": "yêu cầu việc gì (lịch sự)",
      "note": "Ví dụ: She requested that the report be submitted today. — Cô ấy yêu cầu bản báo cáo được nộp hôm nay.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-509c40394c0eaa85",
      "deckId": "toeic-part-12",
      "front": "insist",
      "back": "khăng khăng / nài nỉ việc gì",
      "note": "Ví dụ: He insisted that the team follow the plan. — Anh ấy khăng khăng nhóm phải theo kế hoạch.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dffc177fd0bbfd67",
      "deckId": "toeic-part-12",
      "front": "demand",
      "back": "đòi hỏi cái gì",
      "note": "Ví dụ: Customers demand that the company improve service. — Khách hàng đòi hỏi công ty cải thiện dịch vụ.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dc726d0a525fdaf7",
      "deckId": "toeic-part-12",
      "front": "suggest",
      "back": "gợi ý việc gì",
      "note": "Ví dụ: He suggested that we review the plan. — Anh ấy gợi ý chúng ta xem lại kế hoạch.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0eb15ad185af2b35",
      "deckId": "toeic-part-12",
      "front": "recommend",
      "back": "giới thiệu / khuyên dùng cái gì",
      "note": "Ví dụ: She recommended that he use this software. — Cô ấy giới thiệu/ khuyên anh ta dùng phần mềm này.\nNguồn: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-34a989eb3e220e6b",
      "deckId": "toeic-part-12",
      "front": "important",
      "back": "quan trọng",
      "note": "IPA: /ɪmˈpɔːrtənt/\nVí dụ: It is important to meet deadlines. — Việc đáp ứng hạn chót là quan trọng.\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-26dd7517f5ecee31",
      "deckId": "toeic-part-12",
      "front": "crucial",
      "back": "cực kỳ quan trọng",
      "note": "IPA: /ˈkruːʃl/\nVí dụ: It is crucial to wear a seatbelt while driving — Việc thắt dây an toàn khi lái xe là cực kỳ quan trọng\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a55751cecd11bad8",
      "deckId": "toeic-part-12",
      "front": "essential",
      "back": "thiết yếu",
      "note": "IPA: /ɪˈsenʃl/\nVí dụ: It is essential to follow instructions. — Việc làm theo hướng dẫn là thiết yếu.\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-80ea8bc4ba2d5f41",
      "deckId": "toeic-part-12",
      "front": "necessary",
      "back": "cần thiết",
      "note": "IPA: /ˈnesəseri/\nVí dụ: It is necessary to complete the report. — Cần phải hoàn thành báo cáo.\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-39ca0c269f8be5cb",
      "deckId": "toeic-part-12",
      "front": "vital",
      "back": "cực kỳ cần thiết/ sống còn",
      "note": "IPA: /ˈvaɪtl/\nVí dụ: It is vital to drink enough water every day — Việc uống đủ nước mỗi ngày là cực kỳ cần thiết\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f9d37c23fcc0f03c",
      "deckId": "toeic-part-12",
      "front": "urgent",
      "back": "cấp bách",
      "note": "IPA: /ˈɜːrdʒənt/\nVí dụ: It is urgent to fix this technical problem today — Việc sửa chữa lỗi kỹ thuật này trong hôm nay là rất cấp bách\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eb381108d0d8c070",
      "deckId": "toeic-part-12",
      "front": "advised",
      "back": "được khuyên (nên)",
      "note": "IPA: /ədˈvaɪzd/\nVí dụ: Employees are advised to arrive early. — Nhân viên được khuyên nên đến sớm.\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d0a3630555bbec7f",
      "deckId": "toeic-part-12",
      "front": "required",
      "back": "được yêu cầu (phải)",
      "note": "IPA: /rɪˈkwaɪərd/\nVí dụ: It is required to wear a uniform at school — Việc mặc đồng phục ở trường là điều được yêu cầu\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8ad7037556d07941",
      "deckId": "toeic-part-12",
      "front": "suggested",
      "back": "được gợi ý (nên)",
      "note": "IPA: /səˈdʒestɪd/\nVí dụ: It is suggested to visit the museum in the morning — Du khách được gợi ý nên tham quan bảo tàng vào buổi sáng\nNguồn: Toeic.pdf · Phần 12 · trang 72\nCũng xuất hiện: Toeic.pdf · Phần 12 · trang 72",
      "tags": "TOEIC, Phần 12",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a9fa60d4343616f2",
      "deckId": "toeic-part-13",
      "front": "look at the monitor",
      "back": "nhìn vào màn hình (máy tính)",
      "note": "IPA: /lʊk æt ðə ˈmɑːnɪtər/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cdf6055532c93f08",
      "deckId": "toeic-part-13",
      "front": "look at one’s reflection in the mirror",
      "back": "nhìn hình phản chiếu trong gương",
      "note": "IPA: /lʊk æt wʌnz rɪˈflekʃn ɪn ðə ˈmɪrər/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-41098c4208e23a54",
      "deckId": "toeic-part-13",
      "front": "stare at the notebook",
      "back": "nhìn chằm chằm vào cuốn sổ",
      "note": "IPA: /ster æt ðə ˈnoʊtbʊk/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ec207ea61571fa38",
      "deckId": "toeic-part-13",
      "front": "watch a street performance",
      "back": "xem biểu diễn đường phố",
      "note": "IPA: /wɑːtʃ ə striːt pərˈfɔːrməns/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5bc95812bd91c003",
      "deckId": "toeic-part-13",
      "front": "admire a painting",
      "back": "ngắm tranh",
      "note": "IPA: /ədˈmaɪər ə ˈpeɪntɪŋ/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-805407509b0fc42d",
      "deckId": "toeic-part-13",
      "front": "look through the window",
      "back": "nhìn qua cửa sổ",
      "note": "IPA: /lʊk θruː ðə ˈwɪndoʊ/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-80d92bb78f198030",
      "deckId": "toeic-part-13",
      "front": "look at each other",
      "back": "nhìn nhau",
      "note": "IPA: /lʊk æt iːtʃ ˈʌðər/\nNguồn: Toeic.pdf · Phần 13 · trang 77",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a2fd1ce912a11a4b",
      "deckId": "toeic-part-13",
      "front": "check one’s watch",
      "back": "xem đồng hồ",
      "note": "IPA: /tʃek wʌnz wɑːtʃ/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d7c505c26edd5068",
      "deckId": "toeic-part-13",
      "front": "review some documents",
      "back": "xem xét tài liệu",
      "note": "IPA: /rɪˈvjuː sʌm ˈdɑːkjumənts/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-302f294de6571694",
      "deckId": "toeic-part-13",
      "front": "study the menu",
      "back": "xem thực đơn",
      "note": "IPA: /ˈstʌdi ðə ˈmenjuː/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f95ef2e34f6fd1b6",
      "deckId": "toeic-part-13",
      "front": "inspect a machine",
      "back": "kiểm tra máy móc",
      "note": "IPA: /ɪnˈspekt ə məˈʃiːn/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3daf7448b73fff62",
      "deckId": "toeic-part-13",
      "front": "examine the equipment",
      "back": "kiểm tra thiết bị",
      "note": "IPA: /ɪɡˈzæmɪn ði ɪˈkwɪpmənt/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3afa6a7c12ed79e4",
      "deckId": "toeic-part-13",
      "front": "check the hood",
      "back": "kiểm tra nắp capo xe",
      "note": "IPA: /tʃek ðə hʊd/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d5a801d494ea175b",
      "deckId": "toeic-part-13",
      "front": "point at the monitor",
      "back": "chỉ vào màn hình (máy tính)",
      "note": "IPA: /pɔɪnt æt ðə ˈmɑːnɪtər/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e31bb70fce06e384",
      "deckId": "toeic-part-13",
      "front": "put one’s arms on the counter",
      "back": "đặt tay lên quầy",
      "note": "IPA: /pʊt wʌnz ɑːrmz ɑːn ðə ˈkaʊntər/\nNguồn: Toeic.pdf · Phần 13 · trang 78",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3675238a69880877",
      "deckId": "toeic-part-13",
      "front": "carry some documents",
      "back": "mang tài liệu",
      "note": "IPA: /ˈkæri sʌm ˈdɑːkjumənts/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8c18ed5d7e2b1e9e",
      "deckId": "toeic-part-13",
      "front": "reach for a book on the shelf",
      "back": "với lấy một cuốn sách trên kệ",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nIPA: /riːtʃ ə bʊk ɑːn ðə ʃelf/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eff2c2284463085d",
      "deckId": "toeic-part-13",
      "front": "pick up some flowers",
      "back": "nhặt/cầm hoa lên",
      "note": "IPA: /pɪk ʌp sʌm ˈflaʊərz/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e6a6fe9226e6fcc5",
      "deckId": "toeic-part-13",
      "front": "hold something in hand",
      "back": "cầm vật gì trên tay",
      "note": "IPA: /hoʊld ˈsʌmθɪŋ ɪn hænd/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-18ae52df0186222b",
      "deckId": "toeic-part-13",
      "front": "hold onto a railing",
      "back": "nắm vào lan can",
      "note": "IPA: /hoʊld ˈɑːntuː ə ˈreɪlɪŋ/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3b4f38a2e56832a9",
      "deckId": "toeic-part-13",
      "front": "shake hands",
      "back": "bắt tay",
      "note": "IPA: /ʃeɪk hændz/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e42e2e8429c6496f",
      "deckId": "toeic-part-13",
      "front": "hand someone a newspaper",
      "back": "đưa tờ báo cho ai",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nIPA: /hænd ə ˈnuːzˌpeɪpər/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e9395ac5327299e0",
      "deckId": "toeic-part-13",
      "front": "pour water into a cup",
      "back": "rót nước vào cốc",
      "note": "IPA: /pɔːr ˈwɔːtər ˈɪntuː ə kʌp/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0d1a18b94cf5bab6",
      "deckId": "toeic-part-13",
      "front": "open the bottle’s cap",
      "back": "mở nắp chai",
      "note": "IPA: /ˈoʊpən ðə ˈbɑːtlz kæp/\nNguồn: Toeic.pdf · Phần 13 · trang 79",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-279a90e965146308",
      "deckId": "toeic-part-13",
      "front": "wear an apron",
      "back": "mặc (sẵn) tạp dề (trên người) rồi",
      "note": "IPA: /wer ən ˈeɪprən/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-31ce597e3d7dc061",
      "deckId": "toeic-part-13",
      "front": "button up one’s shirt",
      "back": "cài nút áo",
      "note": "IPA: /ˈbʌtn ʌp wʌnz ʃɜːrt/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6520a7d56000d553",
      "deckId": "toeic-part-13",
      "front": "take off one’s shoes",
      "back": "cởi giày ra",
      "note": "IPA: /teɪk ɔːf wʌnz ʃuːz/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9058119d13b8ec6a",
      "deckId": "toeic-part-13",
      "front": "put on a jacket",
      "back": "mặc áo khoác vào người",
      "note": "IPA: / pʊt ɑːn ə ˈdʒækɪt/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1be830c244814555",
      "deckId": "toeic-part-13",
      "front": "try on some clothes",
      "back": "thử quần áo",
      "note": "IPA: /traɪ ɑːn sʌm kloʊðz/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ca446a30e2f7ab12",
      "deckId": "toeic-part-13",
      "front": "install a projector",
      "back": "lắp máy chiếu",
      "note": "IPA: /ɪnˈstɔːl ə prəˈdʒektər/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d139c098ba9d7119",
      "deckId": "toeic-part-13",
      "front": "tie a boat at the dock",
      "back": "buộc thuyền ở bến",
      "note": "IPA: /taɪ ə boʊt æt ðə dɑːk/\nNguồn: Toeic.pdf · Phần 13 · trang 80",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ff76ed8244ed4d9a",
      "deckId": "toeic-part-13",
      "front": "move some furniture",
      "back": "di chuyển đồ nội thất",
      "note": "IPA: /muːv sʌm ˈfɜːrnɪtʃər/\nNguồn: Toeic.pdf · Phần 13 · trang 81",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-63855b5085abbd92",
      "deckId": "toeic-part-13",
      "front": "feed the birds by hand",
      "back": "cho chim ăn bằng tay",
      "note": "IPA: /fiːd ðə bɜːrdz baɪ hænd/\nNguồn: Toeic.pdf · Phần 13 · trang 81",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cf889235e98b07d8",
      "deckId": "toeic-part-13",
      "front": "sweep the street",
      "back": "quét đường",
      "note": "IPA: /swiːp ðə striːt/\nNguồn: Toeic.pdf · Phần 13 · trang 81",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cc9d2f984b8470a0",
      "deckId": "toeic-part-13",
      "front": "unpack things",
      "back": "dỡ đồ ra",
      "note": "IPA: /ʌnˈpæk θɪŋz/\nNguồn: Toeic.pdf · Phần 13 · trang 81",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-121db83be1410640",
      "deckId": "toeic-part-14",
      "front": "groceries",
      "back": "hàng tạp hóa / rau củ quả",
      "note": "IPA: /ˈɡroʊsəriz/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b404ed3c370c8c26",
      "deckId": "toeic-part-14",
      "front": "vehicle",
      "back": "phương tiện / xe cộ",
      "note": "IPA: /ˈviːəkl/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4e686af7bdcc5ae0",
      "deckId": "toeic-part-14",
      "front": "terminal",
      "back": "sân ga / nhà ga",
      "note": "IPA: /ˈtɜːrmɪnl/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2d807432caec5f3e",
      "deckId": "toeic-part-14",
      "front": "pier",
      "back": "cầu tàu / bến tàu",
      "note": "IPA: /pɪr/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5b0b0c53c761f8e9",
      "deckId": "toeic-part-14",
      "front": "escalator",
      "back": "thang cuốn",
      "note": "IPA: /ˈeskəleɪtər/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d05c34e72352778b",
      "deckId": "toeic-part-14",
      "front": "theatre",
      "back": "nhà hát / rạp hát",
      "note": "IPA: /ˈθiːətər/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6511290f0954617b",
      "deckId": "toeic-part-14",
      "front": "railing",
      "back": "lan can",
      "note": "IPA: /ˈreɪlɪŋ/\nNguồn: Toeic.pdf · Phần 14 · trang 87",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5605a516a7ebf33b",
      "deckId": "toeic-part-14",
      "front": "ladder",
      "back": "cái thang",
      "note": "IPA: /ˈlædər/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d7f4d3ccee7acd3d",
      "deckId": "toeic-part-14",
      "front": "microphone",
      "back": "mi-cro",
      "note": "IPA: /ˈmaɪkrəfoʊn/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-adf0e0999386dae7",
      "deckId": "toeic-part-14",
      "front": "audience",
      "back": "khán giả",
      "note": "IPA: /ˈɔːdiəns/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2295ff7a8bd8b3f2",
      "deckId": "toeic-part-14",
      "front": "patient",
      "back": "bệnh nhân",
      "note": "IPA: /ˈpeɪʃənt/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f0be1f3062319157",
      "deckId": "toeic-part-14",
      "front": "fountain",
      "back": "đài phun nước",
      "note": "IPA: /ˈfaʊntən/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c7ff6dcd94d7161e",
      "deckId": "toeic-part-14",
      "front": "stage",
      "back": "sân khấu",
      "note": "IPA: /steɪdʒ/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1b32c28cb38c0548",
      "deckId": "toeic-part-14",
      "front": "bench",
      "back": "ghế dài",
      "note": "IPA: /bentʃ/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-52b3d4501f252668",
      "deckId": "toeic-part-14",
      "front": "office space",
      "back": "không gian văn phòng",
      "note": "IPA: /ˈɔːfɪs speɪs/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4564257ed8fa7db8",
      "deckId": "toeic-part-14",
      "front": "food order",
      "back": "yêu cầu món ăn / order đồ ăn",
      "note": "IPA: /fuːd ˈɔːrdər/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c12b7c138c5e2c13",
      "deckId": "toeic-part-14",
      "front": "statue",
      "back": "bức tượng",
      "note": "IPA: /ˈstætʃuː/\nNguồn: Toeic.pdf · Phần 14 · trang 88",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-243a152d15adec24",
      "deckId": "toeic-part-14",
      "front": "walking along the street",
      "back": "đang đi bộ dọc con phố",
      "note": "IPA: /ˈwɔːkɪŋ əˈlɔːŋ ðə striːt/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a3b4399ae81ced32",
      "deckId": "toeic-part-14",
      "front": "strolling on the beach",
      "back": "đang tản bộ trên bờ biển",
      "note": "IPA: /ˈstroʊlɪŋ ɑːn ðə biːtʃ/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2e2192e4f217ad2c",
      "deckId": "toeic-part-14",
      "front": "walking towards the pier",
      "back": "đang đi về phía cầu tàu",
      "note": "IPA: /ˈwɔːkɪŋ təˈwɔːrdz ðə pɪr/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dccb13e46158fd00",
      "deckId": "toeic-part-14",
      "front": "going hiking",
      "back": "đang đi leo núi / đi bộ đường dài",
      "note": "IPA: /ˈɡoʊɪŋ ˈhaɪkɪŋ/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-62bb81198df28633",
      "deckId": "toeic-part-14",
      "front": "going up the stairs",
      "back": "đang đi lên cầu thang",
      "note": "IPA: /ˈɡoʊɪŋ ʌp ðə sterz/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b5842e0634dd5237",
      "deckId": "toeic-part-14",
      "front": "climbing up a ladder",
      "back": "đang trèo lên cái thang",
      "note": "IPA: /ˈklaɪmɪŋ ʌp ə ˈlædər/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-915e117579062ca2",
      "deckId": "toeic-part-14",
      "front": "boarding a train",
      "back": "đang lên tàu",
      "note": "IPA: /ˈbɔːrdɪŋ ə treɪn/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2eec3e50ae73fc56",
      "deckId": "toeic-part-14",
      "front": "wheeling the cart into the room",
      "back": "đang lái/ đẩy xe hàng vào trong phòng",
      "note": "IPA: /ˈwiːlɪŋ ðə kɑːrt ˈɪntuː ðə ruːm/\nNguồn: Toeic.pdf · Phần 14 · trang 89",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-078dfe2888345000",
      "deckId": "toeic-part-14",
      "front": "taking escalators to the next floor",
      "back": "đang đi thang cuốn lên tầng kế tiếp",
      "note": "IPA: /ˈteɪkɪŋ ˈeskəleɪtərz tə ðə nekst flɔːr/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4a1f2ee0bcff41bf",
      "deckId": "toeic-part-14",
      "front": "leaning on a railing",
      "back": "đang dựa vào lan can",
      "note": "IPA: /ˈliːnɪŋ ɑːn ə ˈreɪlɪŋ/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8c83a9b10e83a0a2",
      "deckId": "toeic-part-14",
      "front": "leaning against the wall",
      "back": "đang dựa vào tường",
      "note": "IPA: /ˈliːnɪŋ əˈɡenst ðə wɔːl/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3fa117ee4a746c93",
      "deckId": "toeic-part-14",
      "front": "bending over to something",
      "back": "đang cúi người về phía cái gì",
      "note": "IPA: /ˈbendɪŋ ˈoʊvər tə ˈsʌmθɪŋ/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e635356677990e26",
      "deckId": "toeic-part-14",
      "front": "chatting in small groups",
      "back": "đang trò chuyện theo nhóm nhỏ",
      "note": "IPA: /ˈtʃætɪŋ ɪn smɔːl ɡruːps/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b9577779b8069d53",
      "deckId": "toeic-part-14",
      "front": "addressing an audience",
      "back": "đang phát biểu trước khán giả",
      "note": "IPA: /əˈdresɪŋ ən ˈɔːdiəns/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9aa1f0b35cb4cfb3",
      "deckId": "toeic-part-14",
      "front": "giving a speech",
      "back": "đang diễn thuyết/ thuyết trình",
      "note": "IPA: /ˈɡɪvɪŋ ə spiːtʃ/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6f0c3ee859d71960",
      "deckId": "toeic-part-14",
      "front": "speaking into a microphone",
      "back": "đang nói vào micro",
      "note": "IPA: /ˈspiːkɪŋ ˈɪntuː ə ˈmaɪkrəfoʊn/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f26fe665a10c21a0",
      "deckId": "toeic-part-14",
      "front": "conducting a phone conversation",
      "back": "đang nói chuyện điện thoại",
      "note": "IPA: /kənˈdʌktɪŋ ə foʊn ˌkɑːnvərˈseɪʃn/\nNguồn: Toeic.pdf · Phần 14 · trang 90",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-482a14dafa682389",
      "deckId": "toeic-part-14",
      "front": "attending a meeting",
      "back": "đang tham dự cuộc họp",
      "note": "IPA: /əˈtendɪŋ ə ˈmiːtɪŋ/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-809a29514c1d9770",
      "deckId": "toeic-part-14",
      "front": "taking the food order",
      "back": "đang nhận yêu cầu món ăn",
      "note": "IPA: /ˈteɪkɪŋ ðə fuːd ˈɔːrdər/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5b1fdc06cb245e66",
      "deckId": "toeic-part-14",
      "front": "sharing the office space",
      "back": "đang chia sẻ không gian văn phòng (dùng chung không gian văn phòng)",
      "note": "IPA: /ˈʃerɪŋ ði ˈɔːfɪs speɪs/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9b3d771cd98ee30d",
      "deckId": "toeic-part-14",
      "front": "cleaning the street",
      "back": "đang dọn đường phố",
      "note": "IPA: /ˈkliːnɪŋ ðə striːt/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ab35493066b7c51f",
      "deckId": "toeic-part-14",
      "front": "examining the patient",
      "back": "đang khám cho bệnh nhân",
      "note": "IPA: /ɪɡˈzæmɪnɪŋ ðə ˈpeɪʃənt/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d42b5e393aef6996",
      "deckId": "toeic-part-14",
      "front": "gathering around the fountain",
      "back": "đang tụ tập quanh đài phun nước",
      "note": "IPA: /ˈɡæðərɪŋ əˈraʊnd ðə ˈfaʊntən/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9470dbd4f056347e",
      "deckId": "toeic-part-14",
      "front": "gathering around the statue",
      "back": "đang tụ tập quanh bức tượng",
      "note": "IPA: /ˈɡæðərɪŋ əˈraʊnd ðə ˈstætʃuː/\nNguồn: Toeic.pdf · Phần 14 · trang 91",
      "tags": "TOEIC, Phần 14",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ba00c82055fe23b6",
      "deckId": "toeic-part-15",
      "front": "be scattered on the floor",
      "back": "bị để vương vãi trên sàn",
      "note": "IPA: /biː ˈskætərd ɒn ðə flɔːr/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7a55b88ebc2e543b",
      "deckId": "toeic-part-15",
      "front": "be hanging on the wall",
      "back": "đang treo trên tường",
      "note": "IPA: /biː ˈhæŋɪŋ ɒn ðə wɔːl/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-85bbd83be0431681",
      "deckId": "toeic-part-15",
      "front": "be stacked",
      "back": "được xếp chồng lên nhau",
      "note": "IPA: /biː stækt/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a0a6e5f609077633",
      "deckId": "toeic-part-15",
      "front": "be lined up in a row",
      "back": "được xếp thành hàng",
      "note": "IPA: /biː laɪnd ʌp ɪn ə roʊ/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3fff13158d61441f",
      "deckId": "toeic-part-15",
      "front": "be propped up against the wall",
      "back": "được dựng đứng dựa vào tường",
      "note": "IPA: /biː prɒpt ʌp əˈɡenst ðə wɔːl/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-74b80080b70a0f1b",
      "deckId": "toeic-part-15",
      "front": "be occupied",
      "back": "bị chiếm giữ / đã có người ngồi",
      "note": "IPA: /biː ˈɒkjupaɪd/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dcb63a87235fbf9a",
      "deckId": "toeic-part-15",
      "front": "be placed on the counter",
      "back": "được đặt trên quầy",
      "note": "IPA: /biː pleɪst ɒn ðə ˈkaʊntər/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0130a612e3564d78",
      "deckId": "toeic-part-15",
      "front": "be filled with people",
      "back": "đầy chật cứng người / đông đúc",
      "note": "IPA: /biː fɪld wɪð ˈpiːpl/\nNguồn: Toeic.pdf · Phần 15 · trang 96",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8f4c6749a831927f",
      "deckId": "toeic-part-15",
      "front": "be attached to the wall",
      "back": "được gắn vào tường",
      "note": "IPA: /biː əˈtætʃt tə ðə wɔːl/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c103b001991f6f7b",
      "deckId": "toeic-part-15",
      "front": "be covered with the carpet",
      "back": "được trải thảm / được che phủ bằng thảm",
      "note": "IPA: /biː ˈkʌvərd wɪð ðə ˈkɑːrpɪt/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f7bd05b67e682016",
      "deckId": "toeic-part-15",
      "front": "be positioned in the corner",
      "back": "được đặt trong góc",
      "note": "IPA: /biː pəˈzɪʃənd ɪn ðə ˈkɔːrnər/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4b0dea48736ceaa7",
      "deckId": "toeic-part-15",
      "front": "Merchandise is being picked up.",
      "back": "Hàng hóa đang được lấy / nhặt lên",
      "note": "IPA: /ˈmɜːrtʃəndaɪs ɪz ˈbiːɪŋ pɪkt ʌp/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b4e8eee7d6ba9061",
      "deckId": "toeic-part-15",
      "front": "Merchandise is being taken down from the shelf.",
      "back": "Hàng hóa đang được lấy xuống khỏi giá",
      "note": "IPA: /ˈmɜːrtʃəndaɪs ɪz ˈbiːɪŋ ˈteɪkən daʊn frəm ðə ʃelf/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6857d14c67173439",
      "deckId": "toeic-part-15",
      "front": "Furniture is being arranged.",
      "back": "Đồ nội thất đang được sắp xếp",
      "note": "IPA: /ˈfɜːrnɪtʃər ɪz ˈbiːɪŋ əˈreɪndʒd/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-baeabda5b0ca0f60",
      "deckId": "toeic-part-15",
      "front": "Food is being cleared off the table.",
      "back": "Đồ ăn đang được dọn sạch khỏi bàn",
      "note": "IPA: /fuːd ɪz ˈbiːɪŋ klɪrd ɔːf ðə ˈteɪbl/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d0aa9e8d23b0739a",
      "deckId": "toeic-part-15",
      "front": "Some items are being displayed.",
      "back": "Một số mặt hàng đang được trưng bày",
      "note": "Cách diễn đạt liên quan: be on display\nIPA: /sʌm ˈaɪtəmz ɑːr ˈbiːɪŋ dɪˈspleɪd/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f0bb11a40b2962f8",
      "deckId": "toeic-part-15",
      "front": "Flowers are being watered.",
      "back": "Hoa đang được tưới",
      "note": "IPA: /ˈflaʊərz ɑːr ˈbiːɪŋ ˈwɔːtərd/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1044d704a5d3b18f",
      "deckId": "toeic-part-15",
      "front": "Some fruit is being sliced.",
      "back": "Một loại quả đang được cắt lát",
      "note": "IPA: /sʌm fruːt ɪz ˈbiːɪŋ slaɪst/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cac69157a390849a",
      "deckId": "toeic-part-15",
      "front": "Something is being loaded onto a truck.",
      "back": "Cái gì đó đang được chất lên xe tải",
      "note": "IPA: /ˈsʌmθɪŋ ɪz ˈbiːɪŋ ˈloʊdɪd ˈɒntu ə trʌk/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fcde9dae904b4bae",
      "deckId": "toeic-part-15",
      "front": "Something is being weighed.",
      "back": "Cái gì đó đang được cân",
      "note": "IPA: /ˈsʌmθɪŋ ɪz ˈbiːɪŋ weɪd/\nNguồn: Toeic.pdf · Phần 15 · trang 97",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-01ec809f9f65be80",
      "deckId": "toeic-part-15",
      "front": "Some flowers have been planted in a pot.",
      "back": "Hoa đã được trồng trong chậu",
      "note": "IPA: /sʌm ˈflaʊərz hæv bɪn ˈplæntɪd ɪn ə pɒt/\nNguồn: Toeic.pdf · Phần 15 · trang 98",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2d3db89c10e1ae5e",
      "deckId": "toeic-part-15",
      "front": "Flowers have been planted in rows.",
      "back": "Hoa đã được trồng theo hàng",
      "note": "IPA: /ˈflaʊərz hæv bɪn ˈplæntɪd ɪn roʊz/\nNguồn: Toeic.pdf · Phần 15 · trang 98",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-65ddf1ace6aa02c8",
      "deckId": "toeic-part-15",
      "front": "Furniture has been arranged on the patio.",
      "back": "Đồ nội thất / bàn ghế đã được sắp xếp ngoài hiên",
      "note": "IPA: /ˈfɜːrnɪtʃər hæz bɪn əˈreɪndʒd ɒn ðə ˈpætioʊ/\nNguồn: Toeic.pdf · Phần 15 · trang 98",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ed9e547c978071a6",
      "deckId": "toeic-part-15",
      "front": "A door has been left open.",
      "back": "Một cánh cửa đã được để mở",
      "note": "IPA: /ə dɔːr hæz bɪn left ˈoʊpən/\nNguồn: Toeic.pdf · Phần 15 · trang 98",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fc158402e5f9eecc",
      "deckId": "toeic-part-15",
      "front": "Boats are floating on the water.",
      "back": "Những chiếc thuyền đang nổi trên mặt nước",
      "note": "IPA: /boʊts ɑːr ˈfloʊtɪŋ ɒn ðə ˈwɔːtər/\nNguồn: Toeic.pdf · Phần 15 · trang 98",
      "tags": "TOEIC, Phần 15",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3744fdc40e1f893a",
      "deckId": "toeic-part-16",
      "front": "The office is stocked with supplies.",
      "back": "Văn phòng được bổ sung đủ vật tư",
      "note": "IPA: /ði ˈɒfɪs ɪz stɒkt wɪð səˈplaɪz/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c3ea8609fe7ab6bc",
      "deckId": "toeic-part-16",
      "front": "Documents are piled up.",
      "back": "Tài liệu bị chất thành đống",
      "note": "IPA: /ˈdɒkjəmənts ɑːr paɪld ʌp/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2df5d163ec2cdb4a",
      "deckId": "toeic-part-16",
      "front": "Boxes have been stored on the shelves.",
      "back": "Những cái hộp đã được cất lên giá",
      "note": "IPA: /ˈbɒksɪz hæv bɪn stɔːrd ɒn ðə ʃelvz/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f9347ecb80bf6ea2",
      "deckId": "toeic-part-16",
      "front": "label a sample",
      "back": "dán nhãn một sản phẩm mẫu",
      "note": "IPA: /ˈleɪbl ə ˈsæmpl/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6bf78c6fda707c4e",
      "deckId": "toeic-part-16",
      "front": "approach the counter",
      "back": "tiến về phía quầy",
      "note": "IPA: /əˈproʊtʃ ðə ˈkaʊntər/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-76f0fea06ddfad6c",
      "deckId": "toeic-part-16",
      "front": "claim one’s luggage",
      "back": "lấy hành lý của mình",
      "note": "IPA: /kleɪm wʌnz ˈlʌɡɪdʒ/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-93d80cae550689e9",
      "deckId": "toeic-part-16",
      "front": "pile luggage on a cart",
      "back": "chất đống hành lý lên xe đẩy hàng",
      "note": "IPA: /paɪl ˈlʌɡɪdʒ ɒn ə kɑːrt/\nNguồn: Toeic.pdf · Phần 16 · trang 103",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-adc64074b31944ba",
      "deckId": "toeic-part-16",
      "front": "operate the machinery",
      "back": "vận hành cái máy",
      "note": "IPA: /ˈɒpəreɪt ðə məˈʃiːnəri/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-09912b1dc7e9c3d3",
      "deckId": "toeic-part-16",
      "front": "work in an assembly line",
      "back": "làm việc trong dây chuyền lắp ráp",
      "note": "IPA: /wɜːrk ɪn ən əˈsembli laɪn/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3cd060c27e3a72a5",
      "deckId": "toeic-part-16",
      "front": "work on the wires",
      "back": "làm việc trên dây điện",
      "note": "IPA: /wɜːrk ɒn ðə waɪərz/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1024ab163d338fbd",
      "deckId": "toeic-part-16",
      "front": "hammer a nail",
      "back": "đóng đinh bằng búa",
      "note": "IPA: /ˈhæmər ə neɪl/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-38cdcf7abfa24f16",
      "deckId": "toeic-part-16",
      "front": "look at a blueprint",
      "back": "xem bản vẽ kỹ thuật",
      "note": "IPA: /lʊk æt ə ˈbluːprɪnt/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fc5c3c52b1ddaee1",
      "deckId": "toeic-part-16",
      "front": "repair a power cable",
      "back": "sửa chữa dây cáp điện",
      "note": "IPA: /rɪˈper ə ˈpaʊər ˈkeɪbl/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-72e926073b0c22a4",
      "deckId": "toeic-part-16",
      "front": "construct a building",
      "back": "xây dựng một tòa nhà",
      "note": "IPA: /kənˈstrʌkt ə ˈbɪldɪŋ/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6571d12fa0dd4960",
      "deckId": "toeic-part-16",
      "front": "use a device",
      "back": "sử dụng 1 thiết bị",
      "note": "IPA: /juːz ə dɪˈvaɪs/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-458752d9ff5eb0f6",
      "deckId": "toeic-part-16",
      "front": "mow the lawn",
      "back": "cắt cỏ",
      "note": "IPA: /moʊ ðə lɔːn/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c93599468f3e6035",
      "deckId": "toeic-part-16",
      "front": "rake the leaves in the garden",
      "back": "cào lá trong vườn",
      "note": "IPA: /reɪk ðə liːvz ɪn ðə ˈɡɑːrdn/\nNguồn: Toeic.pdf · Phần 16 · trang 104",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f4bdaf234807d7a2",
      "deckId": "toeic-part-16",
      "front": "trim the trees",
      "back": "tỉa cây",
      "note": "IPA: /trɪm ðə triːz/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2669c164f0033434",
      "deckId": "toeic-part-16",
      "front": "shovel snow",
      "back": "xúc tuyết bằng xẻng",
      "note": "IPA: /ˈʃʌvl snoʊ/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f3ef9e417baf3265",
      "deckId": "toeic-part-16",
      "front": "scrub the stairs",
      "back": "cọ các bậc thang",
      "note": "IPA: /skrʌb ðə sterz/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-30187af0426b6f55",
      "deckId": "toeic-part-16",
      "front": "polish the handrail",
      "back": "đánh bóng tay vịn / lan can",
      "note": "IPA: /ˈpɒlɪʃ ðə ˈhændreɪl/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bef0e9b3f30b7b23",
      "deckId": "toeic-part-16",
      "front": "dig a hole",
      "back": "đào một cái hố",
      "note": "IPA: /dɪɡ ə hoʊl/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6a35d0fa23b59ff5",
      "deckId": "toeic-part-16",
      "front": "airplane is landing",
      "back": "máy bay đang hạ cánh",
      "note": "IPA: /ˈerpleɪn ɪz ˈlændɪŋ/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a9a040c5decaf6e8",
      "deckId": "toeic-part-16",
      "front": "airplane is taking off",
      "back": "máy bay đang cất cánh",
      "note": "IPA: /ˈerpleɪn ɪz ˈteɪkɪŋ ɔːf/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e41729c6af02eb33",
      "deckId": "toeic-part-16",
      "front": "park a car",
      "back": "đỗ xe ô tô",
      "note": "IPA: /pɑːrk ə kɑːr/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-61d7ec68a8cafc1d",
      "deckId": "toeic-part-16",
      "front": "look through a telescope",
      "back": "nhìn qua kính viễn vọng",
      "note": "IPA: /lʊk θruː ə ˈtelɪskoʊp/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0f18dc5688869b86",
      "deckId": "toeic-part-16",
      "front": "hand out medicine",
      "back": "phát thuốc",
      "note": "IPA: /hænd aʊt ˈmedɪsɪn/\nNguồn: Toeic.pdf · Phần 16 · trang 105",
      "tags": "TOEIC, Phần 16",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-cc8321d6375c494d",
      "deckId": "toeic-part-17",
      "front": "contract",
      "back": "hợp đồng",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈkɒntrækt/\nVí dụ: Have you drafted the contract yet? — Bạn đã soạn thảo hợp đồng chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a935ae622af6d220",
      "deckId": "toeic-part-17",
      "front": "extend a contract",
      "back": "gia hạn hợp đồng",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /ɪkˈstend ə ˈkɒntrækt/\nVí dụ: Should we extend the contract? — Chúng ta có nên gia hạn hợp đồng không?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eb74c9b604c99eae",
      "deckId": "toeic-part-17",
      "front": "sign a contract",
      "back": "ký hợp đồng",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /saɪn ə ˈkɒntrækt/\nVí dụ: When will they sign the contract? — Khi nào họ sẽ ký hợp đồng?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9300b4d2567aad13",
      "deckId": "toeic-part-17",
      "front": "assign",
      "back": "giao việc",
      "note": "Từ loại / cấu trúc: verb\nIPA: /əˈsaɪn/\nVí dụ: Who assigned this task to you? — Ai đã giao nhiệm vụ này cho bạn?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4a2dbd905287e75a",
      "deckId": "toeic-part-17",
      "front": "authorize",
      "back": "cấp phép",
      "note": "Từ loại / cấu trúc: verb\nIPA: /ˈɔːθəraɪz/\nVí dụ: Did the manager authorize the payment? — Quản lý đã phê duyệt/ cấp phép cho khoản thanh toán chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b301304355429e53",
      "deckId": "toeic-part-17",
      "front": "postpone",
      "back": "trì hoãn",
      "note": "Từ loại / cấu trúc: verb\nIPA: /poʊstˈpoʊn/\nVí dụ: Why was the meeting postponed? — Tại sao cuộc họp bị hoãn?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e3456bc1f4d270f4",
      "deckId": "toeic-part-17",
      "front": "lead",
      "back": "dẫn dắt / chủ trì",
      "note": "Từ loại / cấu trúc: verb\nIPA: /liːd/\nVí dụ: Who will lead the conference? — Ai sẽ chủ trì buổi hội thảo?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5354802d17c74a57",
      "deckId": "toeic-part-17",
      "front": "be in charge of something",
      "back": "chịu trách nhiệm việc gì",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /bi ɪn tʃɑːrdʒ əv/\nVí dụ: Who is in charge of this project? — Ai phụ trách/ chịu trách nhiệm dự án này?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d7086b397761876b",
      "deckId": "toeic-part-17",
      "front": "take over something",
      "back": "đảm nhận công việc",
      "note": "Từ loại / cấu trúc: phrasal verb\nIPA: /teɪk ˈoʊvər/\nVí dụ: Who will take over the account? — Ai sẽ tiếp quản tài khoản này?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-bf90ace460be6649",
      "deckId": "toeic-part-17",
      "front": "hire",
      "back": "thuê/ tuyển dụng",
      "note": "Từ loại / cấu trúc: verb\nIPA: /haɪər/\nVí dụ: Is the company hiring new staff? — Công ty có đang tuyển nhân viên mới không?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1e66a3de7e3495fe",
      "deckId": "toeic-part-17",
      "front": "raise salaries",
      "back": "tăng lương",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /reɪz ˈsæləriz/\nVí dụ: When will the company raise salaries? — Khi nào công ty sẽ tăng lương?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-9f7cd6f1643a4ad2",
      "deckId": "toeic-part-17",
      "front": "transfer to another branch",
      "back": "thuyên chuyển công tác",
      "note": "Từ loại / cấu trúc: phrase\nIPA: /trænsˈfɜːr tə əˈnʌðər bræntʃ/\nVí dụ: Why was he transferred to another branch? — Tại sao anh ấy bị chuyển công tác sang chi nhánh khác?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d80c9bf910f14473",
      "deckId": "toeic-part-17",
      "front": "address",
      "back": "thuyết trình / giải quyết",
      "note": "Từ loại / cấu trúc: verb\nIPA: /əˈdres/\nVí dụ: Did the speaker address the issue? — Diễn giả đã giải quyết vấn đề đó chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-aa53d35cdecfe4a2",
      "deckId": "toeic-part-17",
      "front": "revise",
      "back": "sửa lại",
      "note": "Từ loại / cấu trúc: verb\nIPA: /rɪˈvaɪz/\nVí dụ: Could you revise this report? — Bạn có thể sửa lại báo cáo này không?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f178ad42d80eb9cd",
      "deckId": "toeic-part-17",
      "front": "announce",
      "back": "thông báo",
      "note": "Từ loại / cấu trúc: verb\nIPA: /əˈnaʊns/\nVí dụ: When will they announce the results? — Khi nào họ sẽ công bố kết quả?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a7f9a98ec00b3c77",
      "deckId": "toeic-part-17",
      "front": "file something",
      "back": "lưu hồ sơ",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /faɪl/\nVí dụ: Did you file those documents? — Bạn đã lưu những tài liệu đó chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4cab42aa60b9b0d3",
      "deckId": "toeic-part-17",
      "front": "filing cabinet",
      "back": "tủ tài liệu",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈfaɪlɪŋ ˈkæbɪnət/\nVí dụ: Where is the filing cabinet? — Tủ tài liệu ở đâu?\nNguồn: Toeic.pdf · Phần 17 · trang 110",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b3a348ecfc069071",
      "deckId": "toeic-part-17",
      "front": "office supplies",
      "back": "vật tư văn phòng",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈɒfɪs səˈplaɪz/\nVí dụ: Have we ordered more office supplies? — Chúng ta đã đặt thêm văn phòng phẩm chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b49ee9578f3a02f5",
      "deckId": "toeic-part-17",
      "front": "product description",
      "back": "mô tả sản phẩm",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈprɒdʌkt dɪˈskrɪpʃən/\nVí dụ: Did you read the product description? — Bạn đã đọc mô tả sản phẩm chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a969ec87cdea011a",
      "deckId": "toeic-part-17",
      "front": "subscribe to a magazine",
      "back": "đăng ký mua tạp chí",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /səbˈskraɪb tə ə ˌmæɡəˈziːn/\nVí dụ: Why did you subscribe to that magazine? — Tại sao bạn đăng ký tạp chí đó?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1d630127108f1fea",
      "deckId": "toeic-part-17",
      "front": "refund",
      "back": "hoàn tiền",
      "note": "Từ loại / cấu trúc: verb\nIPA: /ˈriːfʌnd/\nVí dụ: Will the store refund my money? — Cửa hàng có hoàn tiền cho tôi không?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d658ad86e494809a",
      "deckId": "toeic-part-17",
      "front": "return some goods",
      "back": "trả hàng",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /rɪˈtɜːrn sʌm ɡʊdz/\nVí dụ: Why did she return the goods? — Tại sao cô ấy trả hàng?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6df24c372c044a0f",
      "deckId": "toeic-part-17",
      "front": "reserve",
      "back": "đặt chỗ",
      "note": "Cách diễn đạt trong tài liệu: reserve / make a reservation\nTừ loại / cấu trúc: verb phrase\nIPA: /rɪˈzɜːrv/\nVí dụ: Did you make a reservation? — Bạn đã đặt chỗ chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": "make a reservation"
    },
    {
      "id": "toeic-d835f39a99ee4cc0",
      "deckId": "toeic-part-17",
      "front": "fitting room",
      "back": "phòng thử đồ",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈfɪtɪŋ ruːm/\nVí dụ: Where is the fitting room? — Phòng thử đồ ở đâu?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dce4a523852e0af6",
      "deckId": "toeic-part-17",
      "front": "locker room",
      "back": "phòng thay đồ có tủ khóa",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nTừ loại / cấu trúc: noun\nIPA: /ˈlɒkər ruːm/\nVí dụ: Is the locker room downstairs? — Phòng gửi đồ ở tầng dưới phải không?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-41d6f409e16df120",
      "deckId": "toeic-part-17",
      "front": "cafeteria",
      "back": "căn tin / nhà ăn tự phục vụ",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nTừ loại / cấu trúc: noun\nIPA: /ˌkæfəˈtɪəriə/\nVí dụ: Shall we meet in the cafeteria? — Chúng ta gặp nhau ở nhà ăn nhé?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f8ebabd185b93e89",
      "deckId": "toeic-part-17",
      "front": "delivery room",
      "back": "phòng sinh / phòng đẻ",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nTừ loại / cấu trúc: noun\nIPA: /dɪˈlɪvəri ruːm/\nVí dụ: Those boxes should be taken to the delivery room, right? — Những cái hộp này nên được mang tới phòng giao hàng phải không?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-784304f88c91dc66",
      "deckId": "toeic-part-17",
      "front": "closet",
      "back": "tủ quần áo",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˈklɒzɪt/\nVí dụ: Did you check the closet? — Bạn đã kiểm tra cái tủ chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-d329f11d9a60de9b",
      "deckId": "toeic-part-17",
      "front": "drawer",
      "back": "ngăn kéo",
      "note": "Từ loại / cấu trúc: noun\nIPA: /drɔːr/\nVí dụ: What’s in the top drawer? — Có gì trong ngăn kéo trên cùng vậy?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a05744e1bf9b659d",
      "deckId": "toeic-part-17",
      "front": "accommodation",
      "back": "nơi lưu trú / nơi ở",
      "note": "Từ loại / cấu trúc: noun\nIPA: /əˌkɒməˈdeɪʃən/\nVí dụ: Have you arranged the accommodation? — Bạn đã sắp xếp chỗ ở chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-83a2bff84b1d599d",
      "deckId": "toeic-part-17",
      "front": "exhibition",
      "back": "triển lãm",
      "note": "Từ loại / cấu trúc: noun\nIPA: /ˌeksɪˈbɪʃən/\nVí dụ: When does the exhibition open? — Triển lãm khi nào mở cửa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-96044d9734b60441",
      "deckId": "toeic-part-17",
      "front": "plant",
      "back": "nhà máy",
      "note": "Từ loại / cấu trúc: noun\nIPA: /plænt/\nVí dụ: How many people work at the plant? — Có bao nhiêu người làm việc tại nhà máy?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2f07555d3e64c04d",
      "deckId": "toeic-part-17",
      "front": "relocate",
      "back": "chuyển địa điểm",
      "note": "Từ loại / cấu trúc: verb\nIPA: /ˌriːloʊˈkeɪt/\nVí dụ: Why did the company relocate? — Tại sao công ty chuyển địa điểm?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-dd272485ba0ce036",
      "deckId": "toeic-part-17",
      "front": "locate something",
      "back": "định vị / xác định vị trí",
      "note": "Từ loại / cấu trúc: verb phrase\nIPA: /loʊˈkeɪt/\nVí dụ: Were you able to locate the file? — Bạn đã xác định vị trí / định vị hồ sơ chưa?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2116b4b934657a88",
      "deckId": "toeic-part-17",
      "front": "be heading to a place",
      "back": "đang đi về / đến một địa điểm",
      "note": "Đã hiệu chỉnh cách dùng/nghĩa trong tài liệu gốc.\nTừ loại / cấu trúc: phrase\nIPA: /ˈhedɪŋ/\nVí dụ: Are you heading to the station now? — Bạn đang đi về phía nhà ga phải không?\nNguồn: Toeic.pdf · Phần 17 · trang 111",
      "tags": "TOEIC, Phần 17",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-3a0fedaeb58e9511",
      "deckId": "toeic-part-18",
      "front": "Chief Executive Officer (CEO)",
      "back": "giám đốc điều hành",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌtʃiːf ɪɡˌzekjətɪv ˈɒfɪsər/\nVí dụ: Who is the new CEO? — Ai là giám đốc điều hành mới?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e437809b2dfc700a",
      "deckId": "toeic-part-18",
      "front": "General Director",
      "back": "tổng giám đốc",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈdʒenrəl dəˈrektər/\nVí dụ: Has the general director arrived yet? — Tổng giám đốc đã đến chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a3437a6e21fc266e",
      "deckId": "toeic-part-18",
      "front": "Assistant manager",
      "back": "trợ lý giám đốc",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈsɪstənt ˈmænɪdʒər/\nVí dụ: Should I speak to the assistant manager? — Tôi có nên nói chuyện với trợ lý giám đốc không?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-5d50f2c1433a8fe9",
      "deckId": "toeic-part-18",
      "front": "Accounting manager",
      "back": "trưởng phòng kế toán",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈkaʊntɪŋ ˈmænɪdʒər/\nVí dụ: Is the accounting manager in today? — Trưởng phòng kế toán hôm nay có đi làm không?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4bcb9163b4e690d0",
      "deckId": "toeic-part-18",
      "front": "Sales manager",
      "back": "trưởng phòng kinh doanh",
      "note": "Từ loại / cấu trúc: n\nIPA: /seɪlz ˈmænɪdʒər/\nVí dụ: Did the sales manager approve the order? — Trưởng phòng kinh doanh đã duyệt đơn hàng chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6a95110e9e71a09d",
      "deckId": "toeic-part-18",
      "front": "Personnel manager",
      "back": "trưởng phòng nhân sự",
      "note": "Cách diễn đạt liên quan: HR manager\nTừ loại / cấu trúc: n\nIPA: /ˌpɜːrsəˈnel ˈmænɪdʒər/\nVí dụ: Have you met the personnel manager? — Bạn đã gặp trưởng phòng nhân sự chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-2d3931abc39dcacf",
      "deckId": "toeic-part-18",
      "front": "Public Relations Department (PR Dept.)",
      "back": "phòng Quan hệ công chúng",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌpʌblɪk rɪˈleɪʃənz dɪˈpɑːrtmənt/\nVí dụ: PR Dept handles media inquiries. — Phòng Quan hệ công chúng xử lý các câu hỏi của truyền thông.\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1104de251e158405",
      "deckId": "toeic-part-18",
      "front": "Shipping Department",
      "back": "phòng giao hàng",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈʃɪpɪŋ dɪˈpɑːrtmənt/\nVí dụ: Has the shipping department sent the package? — Phòng giao hàng đã gửi bưu kiện chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-77c185ec6473ef71",
      "deckId": "toeic-part-18",
      "front": "Customer-Service Department",
      "back": "phòng chăm sóc khách hàng",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈkʌstəmər ˈsɜːrvɪs dɪˈpɑːrtmənt/\nVí dụ: Should I call the customer-service department? — Tôi có nên gọi phòng chăm sóc khách hàng không?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-582a5164e20a5be0",
      "deckId": "toeic-part-18",
      "front": "headquarters",
      "back": "trụ sở chính",
      "note": "Cách diễn đạt trong tài liệu: headquarters / head office\nTừ loại / cấu trúc: n\nIPA: /ˌhedˈkwɔːrtərz/\nVí dụ: Is the meeting at headquarters? — Cuộc họp có phải ở trụ sở chính không?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": "head office"
    },
    {
      "id": "toeic-dd0a2e56e2b1233a",
      "deckId": "toeic-part-18",
      "front": "branch office",
      "back": "văn phòng chi nhánh",
      "note": "Từ loại / cấu trúc: n\nIPA: /bræntʃ ˈɒfɪs/\nVí dụ: Which branch office do you work at? — Bạn làm việc ở chi nhánh nào?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6949fa6ade1189c0",
      "deckId": "toeic-part-18",
      "front": "board meeting",
      "back": "cuộc họp Ban quản trị",
      "note": "Từ loại / cấu trúc: n\nIPA: /bɔːrd ˈmiːtɪŋ/\nVí dụ: When is the board meeting scheduled? — Cuộc họp ban quản trị được lên lịch khi nào?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-df71fb0bd94cb727",
      "deckId": "toeic-part-18",
      "front": "agenda",
      "back": "lịch trình (họp)",
      "note": "Từ loại / cấu trúc: n\nIPA: /əˈdʒendə/\nVí dụ: Have you reviewed the agenda yet? — Bạn đã xem lịch trình họp chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-85ca6d6d291c070d",
      "deckId": "toeic-part-18",
      "front": "conduct",
      "back": "tiến hành / thực hiện",
      "note": "Từ loại / cấu trúc: v\nIPA: /kənˈdʌkt/\nVí dụ: Who will conduct the interview? — Ai sẽ tiến hành buổi phỏng vấn?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7e58f44655761bc6",
      "deckId": "toeic-part-18",
      "front": "hold an event",
      "back": "tổ chức một sự kiện",
      "note": "IPA: /hoʊld ən ɪˈvent/\nVí dụ: Where will they hold the event? — Họ sẽ tổ chức sự kiện ở đâu?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c4596b900df8fab2",
      "deckId": "toeic-part-18",
      "front": "put off an event",
      "back": "hoãn một sự kiện",
      "note": "Cách diễn đạt liên quan: postpone an event\nTừ loại / cấu trúc: v\nIPA: /pʊt ɔːf ən ɪˈvent/\nVí dụ: Why was the event put off? — Tại sao sự kiện bị hoãn?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fe8a67760360eecb",
      "deckId": "toeic-part-18",
      "front": "pay raise",
      "back": "sự tăng lương",
      "note": "Từ loại / cấu trúc: n\nIPA: /peɪ reɪz/\nVí dụ: Did everyone receive a pay raise? — Mọi người đều được tăng lương phải không?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a72182e6cf204462",
      "deckId": "toeic-part-18",
      "front": "annual audit",
      "back": "kiểm toán hàng năm",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈænjuəl ˈɔːdɪt/\nVí dụ: Has the annual audit been completed? — Cuộc kiểm toán hàng năm đã hoàn tất chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 116",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-1fe289205936c3fd",
      "deckId": "toeic-part-18",
      "front": "application",
      "back": "đơn xin (việc) / ứng dụng (= app)",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˌæplɪˈkeɪʃən/\nVí dụ: Did you submit the application online? — Bạn đã nộp đơn trực tuyến chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-00d89c6761d9ad96",
      "deckId": "toeic-part-18",
      "front": "impression",
      "back": "ấn tượng",
      "note": "IPA: /ɪmˈpreʃən/\nVí dụ: What was your first impression of the hotel? — Ấn tượng đầu tiên của bạn về khách sạn là gì?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ec3915f542e0f8cb",
      "deckId": "toeic-part-18",
      "front": "recover",
      "back": "hồi phục / lấy lại",
      "note": "IPA: /rɪˈkʌvər/\nVí dụ: Has the patient recovered yet? — Bệnh nhân đã hồi phục chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-35101aef2e5cd677",
      "deckId": "toeic-part-18",
      "front": "put Somebody through to",
      "back": "nối máy cho ai",
      "note": "IPA: /pʊt ˈsʌmbədi θruː/\nVí dụ: Could you put me through to Mr. Lee? — Bạn có thể nối máy cho tôi gặp ông Lee không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-58393216032be625",
      "deckId": "toeic-part-18",
      "front": "join",
      "back": "tham gia",
      "note": "Cách diễn đạt trong tài liệu: join / participate in\nTừ loại / cấu trúc: v\nIPA: /dʒɔɪn/\nVí dụ: Are you going to join the workshop? — Bạn sẽ tham gia buổi hội thảo chứ?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": "participate in"
    },
    {
      "id": "toeic-31d5dadf7610534d",
      "deckId": "toeic-part-18",
      "front": "stop by",
      "back": "ghé qua",
      "note": "Từ loại / cấu trúc: v\nIPA: /stɒp baɪ/\nVí dụ: Can you stop by my office later? — Bạn có thể ghé qua văn phòng tôi sau không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-fde281f3efb869cd",
      "deckId": "toeic-part-18",
      "front": "satisfied",
      "back": "hài lòng",
      "note": "Từ loại / cấu trúc: adj\nIPA: /ˈsætɪsfaɪd/\nVí dụ: Were the clients satisfied with the service? — Khách hàng có hài lòng với dịch vụ không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-7a0d91593df9293a",
      "deckId": "toeic-part-18",
      "front": "restricted",
      "back": "bị hạn chế",
      "note": "Từ loại / cấu trúc: adj\nIPA: /rɪˈstrɪktɪd/\nVí dụ: Is access to this area restricted? — Khu vực này có bị hạn chế ra vào không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f3e8234402a37d50",
      "deckId": "toeic-part-18",
      "front": "appreciate",
      "back": "đánh giá cao / cảm kích/ trân trọng",
      "note": "Từ loại / cấu trúc: v\nIPA: /əˈpriːʃieɪt/\nVí dụ: I do appreciate your help. — Tôi thực sự đánh giá cao/ cảm kích trước sự giúp đỡ của bạn.\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-f9c3d3f7e8aa7602",
      "deckId": "toeic-part-18",
      "front": "figure out",
      "back": "tìm ra / khám phá ra",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈfɪɡjər aʊt/\nVí dụ: Did you figure out the problem? — Bạn đã tìm ra vấn đề chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c73f68f69e23880e",
      "deckId": "toeic-part-18",
      "front": "leave of absence",
      "back": "sự nghỉ phép",
      "note": "Từ loại / cấu trúc: n\nIPA: /liːv əv ˈæbsəns/\nVí dụ: Is she on a leave of absence? — Cô ấy đang nghỉ phép phải không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-0487c249731a7d90",
      "deckId": "toeic-part-18",
      "front": "procedure",
      "back": "quy trình / thủ tục",
      "note": "Từ loại / cấu trúc: n\nIPA: /prəˈsiːdʒər/\nVí dụ: Do you know about the safety procedure here? — Bạn có biết về quy trình/ thủ tục an toàn ở đây không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8589c63b0943a62b",
      "deckId": "toeic-part-18",
      "front": "maintenance",
      "back": "bảo trì",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈmeɪntənəns/\nVí dụ: When will the maintenance work begin? — Khi nào công việc bảo trì sẽ bắt đầu?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-b2dae5aed5b773b6",
      "deckId": "toeic-part-18",
      "front": "expire",
      "back": "hết hạn",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɪkˈspaɪər/\nVí dụ: When does your passport expire? — Hộ chiếu của bạn hết hạn khi nào?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-4b3baa4f4e5850ea",
      "deckId": "toeic-part-18",
      "front": "post office",
      "back": "bưu điện",
      "note": "Từ loại / cấu trúc: n\nIPA: /poʊst ˈɒfɪs/\nVí dụ: Is there a post office nearby? — Có bưu điện nào gần đây không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6a79b51fec89db97",
      "deckId": "toeic-part-18",
      "front": "cashier",
      "back": "nhân viên thu ngân",
      "note": "Từ loại / cấu trúc: n\nIPA: /kæˈʃɪr/\nVí dụ: Has the cashier given you the receipt? — Nhân viên thu ngân đã đưa hóa đơn cho bạn chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-19026d539c3f2785",
      "deckId": "toeic-part-18",
      "front": "go on vacation",
      "back": "đi nghỉ / đi du lịch",
      "note": "Từ loại / cấu trúc: v\nIPA: /ɡoʊ ɒn veɪˈkeɪʃən/\nVí dụ: When are you going on vacation? — Khi nào bạn đi du lịch?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-8a84e406c08ac959",
      "deckId": "toeic-part-18",
      "front": "route",
      "back": "tuyến đường",
      "note": "Từ loại / cấu trúc: n\nIPA: /ruːt/\nVí dụ: Which bus route should I take? — Tôi nên đi tuyến xe buýt nào?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-e0c146e3d9648bd1",
      "deckId": "toeic-part-18",
      "front": "rental",
      "back": "việc cho thuê (nhà)",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈrentl/\nVí dụ: Is the rental fee included? — Phí thuê đã được bao gồm chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-ee2c17d0b696f1b1",
      "deckId": "toeic-part-18",
      "front": "claim baggage",
      "back": "lấy hành lý",
      "note": "Từ loại / cấu trúc: v\nIPA: /kleɪm ˈbæɡɪdʒ/\nVí dụ: Where can I claim my baggage? — Tôi có thể lấy hành lý ở đâu?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-61095998fa270770",
      "deckId": "toeic-part-18",
      "front": "subway station",
      "back": "ga tàu điện ngầm",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈsʌbweɪ ˈsteɪʃən/\nVí dụ: Is the subway station far from here? — Ga tàu điện ngầm có xa đây không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-6c71b2fbb0eeae93",
      "deckId": "toeic-part-18",
      "front": "refreshments",
      "back": "đồ ăn nhẹ",
      "note": "Từ loại / cấu trúc: n\nIPA: /rɪˈfreʃmənts/\nVí dụ: Will refreshments be provided? — Có phục vụ đồ ăn nhẹ không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-c318132fa32974d9",
      "deckId": "toeic-part-18",
      "front": "brochure",
      "back": "tờ rơi quảng cáo",
      "note": "Cách diễn đạt trong tài liệu: brochure / leaflet\nTừ loại / cấu trúc: n\nIPA: /broʊˈʃʊr/\nVí dụ: Did you pick up a brochure at the entrance? — Bạn đã lấy tờ rơi ở lối vào chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": "leaflet"
    },
    {
      "id": "toeic-9ba5d957f2837308",
      "deckId": "toeic-part-18",
      "front": "warranty",
      "back": "bảo hành",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈwɔːrənti/\nVí dụ: Does this laptop come with a warranty? — Chiếc laptop này có kèm bảo hành không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-a65dd3628de58bb9",
      "deckId": "toeic-part-18",
      "front": "demonstrate",
      "back": "trình bày / minh họa sản phẩm",
      "note": "Từ loại / cấu trúc: v\nIPA: /ˈdemənstreɪt/\nVí dụ: Will they demonstrate the new software today? — Họ sẽ trình bày/ minh họa phần mềm mới hôm nay phải không?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-13d853006f71ed7b",
      "deckId": "toeic-part-18",
      "front": "sponsor",
      "back": "tài trợ (v); nhà tài trợ (n)",
      "note": "IPA: /ˈspɒnsər/\nVí dụ: Who sponsored the conference? — Ai đã tài trợ hội nghị?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-eb0b9c61cefd6235",
      "deckId": "toeic-part-18",
      "front": "charity",
      "back": "từ thiện",
      "note": "Từ loại / cấu trúc: n\nIPA: /ˈtʃærəti/\nVí dụ: Did you donate to the charity event? — Bạn đã quyên góp cho sự kiện từ thiện chưa?\nNguồn: Toeic.pdf · Phần 18 · trang 117",
      "tags": "TOEIC, Phần 18",
      "acceptedEnglish": ""
    },
    {
      "id": "toeic-330e5ec6494a227b",
      "deckId": "toeic-part-13",
      "front": "pack things",
      "back": "đóng gói đồ",
      "note": "IPA: /pæk θɪŋz/\nNguồn: Toeic.pdf · Phần 13 · trang 81",
      "tags": "TOEIC, Phần 13",
      "acceptedEnglish": ""
    },
    {
      "id": "kma-a1-ch3-3ddf370bef374c31",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int k\\,dx$ với $k$ là hằng số.",
      "back": "$kx+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-f168b5cf2c2e14ed",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int x^\\alpha\\,dx$ với $\\alpha\\ne-1$.",
      "back": "$\\dfrac{x^{\\alpha+1}}{\\alpha+1}+C$. Trên khoảng xác định; với số mũ thực bất kỳ có thể xét $x>0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-76498b550be26661",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{x}$.",
      "back": "$\\ln|x|+C$, trên khoảng không chứa $0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-29c84335ab3bd907",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{ax+b}$.",
      "back": "$\\dfrac1a\\ln|ax+b|+C$, $a\\ne0$, $ax+b\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-95a4e50a405d955c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int e^x\\,dx$.",
      "back": "$e^x+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-85668099a0c819f7",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int e^{kx}\\,dx$ với $k\\ne0$.",
      "back": "$\\dfrac1k e^{kx}+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-67cb29449e421493",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int a^x\\,dx$.",
      "back": "$\\dfrac{a^x}{\\ln a}+C$, $a>0$, $a\\ne1$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-ea7d66e74d2ce62e",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\sin x\\,dx$.",
      "back": "$-\\cos x+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-a9a99267feab8232",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\cos x\\,dx$.",
      "back": "$\\sin x+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-b497c266925f9461",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{\\cos^2x}$.",
      "back": "$\\tan x+C$, trên khoảng $\\cos x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-508ce3a7a8877726",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{\\sin^2x}$.",
      "back": "$-\\cot x+C$, trên khoảng $\\sin x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-17e6587990a0d4bd",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\tan x\\,dx$.",
      "back": "$-\\ln|\\cos x|+C$, $\\cos x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-25d252feeaca3a3e",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\cot x\\,dx$.",
      "back": "$\\ln|\\sin x|+C$, $\\sin x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-6f11e79b380a3f7c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{1+x^2}$.",
      "back": "$\\arctan x+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-a1da7390729a4cee",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{\\sqrt{1-x^2}}$.",
      "back": "$\\arcsin x+C$, $|x|<1$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-87110e17dc2524b0",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{x^2+a^2}$ với $a>0$.",
      "back": "$\\dfrac1a\\arctan\\dfrac{x}{a}+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-1bbc565ed1db2252",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{\\sqrt{a^2-x^2}}$ với $a>0$.",
      "back": "$\\arcsin\\dfrac{x}{a}+C$, $|x|<a$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Nguyên hàm cơ bản"
    },
    {
      "id": "kma-a1-ch3-1d903ab084ad373f",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $u=g(x)$, công thức đổi biến trong nguyên hàm là gì?",
      "back": "$du=g'(x)dx$, $\\int f(g(x))g'(x)dx=\\int f(u)du=F(g(x))+C$ nếu $F'=f$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-7d639ca694c5b1bd",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{g'(x)}{g(x)}dx$.",
      "back": "$\\ln|g(x)|+C$, trên khoảng $g(x)\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-7ded050e94abf64c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int g'(x)e^{g(x)}dx$.",
      "back": "$e^{g(x)}+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-ebfeba02dbb864d3",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int g'(x)[g(x)]^\\alpha dx$ với $\\alpha\\ne-1$.",
      "back": "$\\dfrac{[g(x)]^{\\alpha+1}}{\\alpha+1}+C$, trên khoảng các lũy thừa xác định và khả vi.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-4949e65d65094748",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{g'(x)}{1+g(x)^2}dx$.",
      "back": "$\\arctan g(x)+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-c26008e7e811d4b6",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\cos3x\\,dx$ (chú ý hệ số).",
      "back": "$\\dfrac13\\sin3x+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 1. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Đổi biến"
    },
    {
      "id": "kma-a1-ch3-a5adbec69ca5d92c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Công thức tích phân từng phần không xác định là gì?",
      "back": "$\\int u\\,dv=uv-\\int v\\,du$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-a28921dad155cc87",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Công thức tích phân từng phần trên $[a,b]$ là gì?",
      "back": "$\\int_a^b u\\,dv=[uv]_a^b-\\int_a^b v\\,du$, với các hàm đủ trơn (chẳng hạn $u,v\\in C^1[a,b]$).",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-2f64dfb23c26c67e",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với tích phân đa thức nhân hàm mũ hoặc sin/cos, thường chọn $u$ thế nào?",
      "back": "Chọn $u=P(x)$ là đa thức; phần còn lại làm $dv$ để đạo hàm $u$ giảm bậc.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-83827344ff1fd819",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $\\int P(x)\\ln x\\,dx$, thường chọn $u,dv$ thế nào?",
      "back": "$u=\\ln x$, $dv=P(x)dx$, với $x>0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-92af4b4eed92a8f3",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tích phân riêng $\\ln x$, $\\arctan x$ hoặc $\\arcsin x$: chọn từng phần thế nào?",
      "back": "Chọn $u$ là hàm đang lấy nguyên hàm và $dv=dx$, xét trên khoảng hàm khả vi.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-b684a812e4fc138d",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int xe^{kx}\\,dx$ với $k\\ne0$.",
      "back": "$\\dfrac{xe^{kx}}k-\\dfrac{e^{kx}}{k^2}+C$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-1a0017fe1e949714",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\ln x\\,dx$.",
      "back": "$x\\ln x-x+C$, $x>0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân từng phần"
    },
    {
      "id": "kma-a1-ch3-3e3689de92983b17",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Trước khi tách $P(x)/Q(x)$, cần làm gì nếu $\\deg P\\ge\\deg Q$?",
      "back": "Chia đa thức để được phần đa thức và phân thức có tử bậc nhỏ hơn mẫu.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-6bb0e395a2dbefb1",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nhân tử mẫu lặp $(x-a)^m$ cần những dạng phân thức đơn nào?",
      "back": "$\\dfrac{A_1}{x-a}+\\dfrac{A_2}{(x-a)^2}+\\cdots+\\dfrac{A_m}{(x-a)^m}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-462bebebdabba7a9",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nhân tử bậc hai vô nghiệm thực $Q_2(x)^m$ cần dạng phân thức đơn nào?",
      "back": "$\\displaystyle\\sum_{j=1}^m\\frac{B_jx+C_j}{Q_2(x)^j}$. Tử ở mỗi hạng có bậc nhỏ hơn $2$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-17b82c26bb759185",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int\\frac{dx}{(ax+b)^m}$ với $a\\ne0$, $m\\ne1$.",
      "back": "$\\dfrac{(ax+b)^{1-m}}{a(1-m)}+C$, trên khoảng biểu thức xác định.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-d2466dbf251f4297",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Xử lý mẫu $ax^2+bx+c$ thế nào khi $\\Delta=b^2-4ac>0$?",
      "back": "Phân tích $ax^2+bx+c=a(x-x_1)(x-x_2)$ với hai nghiệm thực phân biệt; rồi tách phân thức ($a\\ne0$).",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-82b8f11e617d934e",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Viết $ax^2+bx+c$ khi $\\Delta=0$ và $a\\ne0$.",
      "back": "$a\\left(x+\\dfrac{b}{2a}\\right)^2$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-5be4f5849cef4af2",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Hoàn thành bình phương $ax^2+bx+c$ khi $\\Delta<0$.",
      "back": "$a\\left[\\left(x+\\dfrac b{2a}\\right)^2+\\dfrac{4ac-b^2}{4a^2}\\right]$, $a\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-a22173cecaee20c4",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tách tử $Ax+B$ theo đạo hàm của $Q=ax^2+bx+c$ thế nào?",
      "back": "$\\dfrac{Ax+B}{Q}=\\dfrac A{2a}\\dfrac{Q'}Q+\\left(B-\\dfrac{Ab}{2a}\\right)\\dfrac1Q$, $a\\ne0$, $Q\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 2. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Hàm hữu tỉ"
    },
    {
      "id": "kma-a1-ch3-4b9b4f14b1588322",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Điền $\\sin^2x+\\cos^2x=\\ldots$ .",
      "back": "$1$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-d938b367c2823796",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Điền $1+\\tan^2x=\\ldots$ .",
      "back": "$\\dfrac1{\\cos^2x}$, $\\cos x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-7359e50947b8089f",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi tích $\\sin x\\cos x$ thành hàm góc đôi.",
      "back": "$\\sin x\\cos x=\\dfrac12\\sin2x$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-ae675706c13219c0",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Viết $1+\\cos x$ theo góc $x/2$.",
      "back": "$1+\\cos x=2\\cos^2(x/2)$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-cd1a8b40f572781a",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi $2\\sin A\\cos B$ thành tổng.",
      "back": "$\\sin(A+B)+\\sin(A-B)$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-09774c7122701c37",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi $2\\cos A\\cos B$ thành tổng.",
      "back": "$\\cos(A+B)+\\cos(A-B)$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-4561860a91f8cc51",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi $2\\sin A\\sin B$ thành tổng.",
      "back": "$\\cos(A-B)-\\cos(A+B)$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-1e2e7f42388e64ce",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $\\int\\sin^m x\\cos^n x\\,dx$ ($m,n$ nguyên không âm), làm gì khi $m$ lẻ?",
      "back": "Tách một $\\sin x\\,dx$, đổi các lũy thừa sin còn lại bằng $1-\\cos^2x$, đặt $t=\\cos x$, $dt=-\\sin x\\,dx$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-c9f412314b3761b2",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $\\int\\sin^m x\\cos^n x\\,dx$ ($m,n$ nguyên không âm), làm gì khi $n$ lẻ?",
      "back": "Tách một $\\cos x\\,dx$, đổi các lũy thừa cos còn lại bằng $1-\\sin^2x$, đặt $t=\\sin x$, $dt=\\cos x\\,dx$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-80b25f63cda67a78",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $\\int\\sin^m x\\cos^n x\\,dx$, làm gì khi cả hai số mũ đều chẵn?",
      "back": "Dùng công thức hạ bậc $\\sin^2x=(1-\\cos2x)/2$ và $\\cos^2x=(1+\\cos2x)/2$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-872fd683e49f0ad6",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan x$: $\\sin^2x$ bằng gì?",
      "back": "$\\dfrac{t^2}{1+t^2}$, trên khoảng $\\cos x\\ne0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-985c4504f963059a",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan x$: $\\cos^2x$ bằng gì?",
      "back": "$\\dfrac1{1+t^2}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-c5223af8f02be3b1",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan x$: $dx$ bằng gì?",
      "back": "$\\dfrac{dt}{1+t^2}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-9b0162b3f51236f5",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan(x/2)$: $\\sin x$ bằng gì?",
      "back": "$\\dfrac{2t}{1+t^2}$, trên khoảng phép đặt xác định.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-9490b0fd825266f4",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan(x/2)$: $\\cos x$ bằng gì?",
      "back": "$\\dfrac{1-t^2}{1+t^2}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-59a3806eb880a3fe",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan(x/2)$: $dx$ bằng gì?",
      "back": "$\\dfrac{2\\,dt}{1+t^2}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-fe6bc3c7b24df43f",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $t=\\tan(x/2)$, biến đổi $\\int\\frac{dx}{a\\sin x+b\\cos x+c}$.",
      "back": "$\\int\\dfrac{2\\,dt}{(c-b)t^2+2at+b+c}$, trên khoảng mẫu khác $0$ và phép đặt xác định.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-8e8818d3260d2489",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Gặp $\\sqrt{a^2-x^2}$ ($a>0$), có thể đặt biến lượng giác nào?",
      "back": "$x=a\\sin t$, $dx=a\\cos t\\,dt$; chọn $-\\pi/2<t<\\pi/2$ khi $|x|<a$. Khi đó căn bằng $a\\cos t$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-9d968c01c0bdc7ac",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Gặp $\\sqrt{a^2+x^2}$ ($a>0$), có thể đặt biến lượng giác nào?",
      "back": "$x=a\\tan t$, $dx=a\\sec^2t\\,dt$, $-\\pi/2<t<\\pi/2$; căn bằng $a\\sec t$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-cec6f04d93975a23",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Gặp $\\sqrt{x^2-a^2}$ ($a>0$), có thể đặt biến lượng giác nào?",
      "back": "$x=a\\sec t$ nếu $x>a$, hoặc $x=-a\\sec t$ nếu $x<-a$, với $0<t<\\pi/2$. Khi đó căn bằng $a\\tan t$; lấy $dx$ theo nhánh đã chọn.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 3. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Lượng giác và đổi biến"
    },
    {
      "id": "kma-a1-ch3-299acd25961fe3fc",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Công thức Newton–Leibniz cho $\\int_a^b f(x)dx$ là gì?",
      "back": "$F(b)-F(a)$ nếu $F'=f$; điều kiện đủ thông dụng: $f$ liên tục trên $[a,b]$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-703d7146cc9b1b34",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tích phân có hai cận bằng nhau bằng gì?",
      "back": "$\\int_a^a f(x)dx=0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-cf928a86a6034f78",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi thứ tự cận tích phân thì kết quả đổi thế nào?",
      "back": "$\\int_a^b f(x)dx=-\\int_b^a f(x)dx$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-dc98f5c096528e21",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tách tích phân tại $c\\in[a,b]$ theo công thức nào?",
      "back": "$\\int_a^b f=\\int_a^c f+\\int_c^b f$, khi các tích phân tồn tại.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-7e26f216eda2524d",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính tuyến tính của tích phân xác định là gì?",
      "back": "$\\int_a^b(\\alpha f+\\beta g)dx=\\alpha\\int_a^b fdx+\\beta\\int_a^b gdx$, $\\alpha,\\beta$ là hằng số.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-dc2151e35bd036a9",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nếu $m\\le f(x)\\le M$ trên $[a,b]$, chặn tích phân thế nào?",
      "back": "$m(b-a)\\le\\int_a^b f(x)dx\\le M(b-a)$, $a<b$, $f$ khả tích.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-6693b4bee038f2ab",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nếu $f\\le g$ trên $[a,b]$, so sánh hai tích phân thế nào?",
      "back": "$\\int_a^b f(x)dx\\le\\int_a^b g(x)dx$, với $a<b$ và hai hàm khả tích.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-36165044108b253a",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Giá trị trung bình của $f$ trên $[a,b]$ là gì?",
      "back": "$f_{\\mathrm{tb}}=\\dfrac1{b-a}\\int_a^b f(x)dx$ ($a<b$). Nếu $f$ liên tục thì có $c\\in[a,b]$ sao cho $f(c)=f_{\\mathrm{tb}}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-61ba670153b2aecc",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đạo hàm của $F(x)=\\int_a^x f(t)dt$ là gì?",
      "back": "$F'(x)=f(x)$ nếu $f$ liên tục tại $x$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-e776f5fc32e59168",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đạo hàm của $\\int_{h(x)}^{g(x)}f(t)dt$ là gì?",
      "back": "$f(g(x))g'(x)-f(h(x))h'(x)$, với $f$ liên tục, $g,h$ khả vi.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-3205babaccc34c3c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đổi biến $u=g(x)$ trong tích phân xác định thì đổi cận thế nào?",
      "back": "$\\int_a^b f(g(x))g'(x)dx=\\int_{g(a)}^{g(b)}f(u)du$, với các hàm đủ trơn. Không giữ cận $a,b$ cho biến $u$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-09e663158245f560",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Hàm chẵn khả tích trên $[-a,a]$ ($a>0$): rút gọn tích phân thế nào?",
      "back": "$\\int_{-a}^a f(x)dx=2\\int_0^a f(x)dx$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-5d8e37393ed3ab6b",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Hàm lẻ khả tích trên $[-a,a]$: tích phân bằng gì?",
      "back": "$\\int_{-a}^a f(x)dx=0$. Phải kiểm tra tích phân tồn tại; tính lẻ không chữa được điểm kỳ dị.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-834a28f4743fc88f",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Cách tính $\\int_a^b|f(x)|dx$ khi $f$ đổi dấu?",
      "back": "Tách khoảng tại các điểm đổi dấu; dùng $|f|=f$ nơi $f\\ge0$ và $|f|=-f$ nơi $f<0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-630e3dfa724801fe",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Diện tích giữa hai đồ thị $y=f(x)$ và $y=g(x)$ trên $[a,b]$ là gì?",
      "back": "$S=\\int_a^b|f(x)-g(x)|dx$, với các hàm liên tục (hoặc đủ điều kiện khả tích).",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-ddb18e7961f1c115",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Thể tích khối tròn xoay bằng phương pháp vành khăn là gì?",
      "back": "$V=\\pi\\int_a^b[R(x)^2-r(x)^2]dx$, với $R\\ge r\\ge0$ là bán kính ngoài và trong. Không dùng $(R-r)^2$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-9e432984ad0dc9a3",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Kết quả tích phân xác định có cộng $C$ không?",
      "back": "Không. Tính hiệu giá trị nguyên hàm tại hai cận; hằng số $C$ bị triệt tiêu.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 4. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân xác định"
    },
    {
      "id": "kma-a1-ch3-21e4167405098b6e",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Định nghĩa $\\int_a^{+\\infty}f(x)dx$ là gì?",
      "back": "$\\lim_{T\\to+\\infty}\\int_a^T f(x)dx$. Hội tụ khi giới hạn hữu hạn (và $f$ khả tích trên các đoạn hữu hạn đang xét).",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-91e19366e9199f34",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Định nghĩa $\\int_{-\\infty}^b f(x)dx$ là gì?",
      "back": "$\\lim_{T\\to-\\infty}\\int_T^b f(x)dx$. Hội tụ khi giới hạn hữu hạn.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-120182017b979ce2",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Khi nào $\\int_{-\\infty}^{+\\infty}f(x)dx$ hội tụ?",
      "back": "Chọn điểm hữu hạn $c$; cả $\\int_{-\\infty}^c f$ và $\\int_c^{+\\infty}f$ phải hội tụ. Không chỉ lấy cận đối xứng.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-e4eb4458919a1724",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Kỳ dị ở cận trái $a$: định nghĩa $\\int_a^b f(x)dx$ thế nào?",
      "back": "$\\lim_{t\\to a^+}\\int_t^b f(x)dx$; hội tụ nếu giới hạn hữu hạn, khi không có kỳ dị khác.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-2284c841713e282b",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Kỳ dị ở cận phải $b$: định nghĩa $\\int_a^b f(x)dx$ thế nào?",
      "back": "$\\lim_{t\\to b^-}\\int_a^t f(x)dx$; hội tụ nếu giới hạn hữu hạn, khi không có kỳ dị khác.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-1354e6d3b853aa41",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Điều kiện hội tụ và giá trị của $\\int_1^{+\\infty}x^{-p}dx$?",
      "back": "Hội tụ khi và chỉ khi $p>1$, giá trị $\\dfrac1{p-1}$. Phân kỳ nếu $p\\le1$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-499b60350a843aae",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Điều kiện hội tụ và giá trị của $\\int_0^1x^{-p}dx$?",
      "back": "Hội tụ khi và chỉ khi $p<1$, giá trị $\\dfrac1{1-p}$. Phân kỳ nếu $p\\ge1$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-610702bbd36f673c",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int_a^{+\\infty}x^{-p}dx$ với $a>0$, $p>1$.",
      "back": "$\\dfrac{a^{1-p}}{p-1}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-0f416731c38c6838",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int_0^b x^{-p}dx$ với $b>0$, $p<1$.",
      "back": "$\\dfrac{b^{1-p}}{1-p}$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-fa1107a1dae8bd64",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Tính $\\int_0^{+\\infty}e^{-kx}dx$ với $k>0$.",
      "back": "$\\dfrac1k$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-38a61cfb5e95d769",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Hàm có điểm kỳ dị $c\\in(a,b)$: xét hội tụ thế nào?",
      "back": "Tách $\\int_a^c f$ và $\\int_c^b f$; từng tích phân phải có giới hạn hữu hạn riêng.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-3366283dd9dff30a",
      "deckId": "kma-a1-ch3-integrals",
      "front": "$\\int_{-1}^1\\frac{dx}{x}$ có bằng $0$ nhờ tính lẻ không?",
      "back": "Không. Tích phân suy rộng phân kỳ ở $0$; giới hạn đối xứng không phải điều kiện hội tụ của tích phân suy rộng.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-11b7c52f61c48735",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Có $p$ nào làm $\\int_0^{+\\infty}x^{-p}dx$ hội tụ không?",
      "back": "Không. Gần $0$ cần $p<1$, còn gần $+\\infty$ cần $p>1$; không thể đồng thời thỏa mãn.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 5. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Tích phân suy rộng"
    },
    {
      "id": "kma-a1-ch3-164f09c13ff043db",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nếu $0\\le f\\le g$ gần điểm suy rộng và $\\int g$ hội tụ, suy ra gì?",
      "back": "$\\int f$ hội tụ. Giả sử các hàm khả tích trên các đoạn còn lại.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-1ff0d8a4b8b763c2",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Nếu $0\\le f\\le g$ gần điểm suy rộng và $\\int f$ phân kỳ, suy ra gì?",
      "back": "$\\int g$ phân kỳ.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-93ff00b47af15adc",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $f,g>0$, nếu $\\lim f/g=L\\in(0,+\\infty)$ tại điểm suy rộng thì sao?",
      "back": "Hai tích phân cùng hội tụ hoặc cùng phân kỳ, giả sử phần còn lại của miền không gây kỳ dị khác.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-1ac65563ea4a80a2",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $f,g>0$, nếu $f/g\\to0$ và $\\int g$ hội tụ thì sao?",
      "back": "$\\int f$ hội tụ.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-37913c76a872e89a",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Với $f,g>0$, nếu $f/g\\to+\\infty$ và $\\int g$ phân kỳ thì sao?",
      "back": "$\\int f$ phân kỳ.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-47d82b3f4e30f771",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Phân thức $P_m(x)/Q_n(x)$ xét ở $+\\infty$: tiêu chuẩn bậc là gì?",
      "back": "$P_m/Q_n\\sim Cx^{m-n}$ ($C\\ne0$). Phần đuôi tích phân hội tụ khi $n-m>1$, phân kỳ khi $n-m\\le1$; cần xét riêng các cực hữu hạn nếu có.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-3fe479207b887aa6",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Xét phân thức gần $0$, có dùng ngay bậc lớn nhất của tử và mẫu không?",
      "back": "Không. Xét số hạng lũy thừa thấp nhất khác $0$ của tử và mẫu để tìm tương đương gần $0$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-019d2f3cac518fae",
      "deckId": "kma-a1-ch3-integrals",
      "front": "$f(x)\\to0$ khi $x\\to+\\infty$ đã đủ để tích phân hội tụ chưa?",
      "back": "Chưa. Ví dụ $1/x\\to0$ nhưng $\\int_1^{+\\infty}dx/x$ phân kỳ.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-21839cc981db7050",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Đặt $u=x^2+1$ trong $\\int_0^1 2x\\cos(x^2+1)dx$: tích phân mới là gì?",
      "back": "$\\int_1^2\\cos u\\,du$ vì $x=0\\Rightarrow u=1$, $x=1\\Rightarrow u=2$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, So sánh hội tụ và lỗi thường gặp"
    },
    {
      "id": "kma-a1-ch3-fb917e1dcc8edf38",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Công thức độ dài cung $y=f(x)$ trên $[a,b]$ là gì?",
      "back": "$L=\\int_a^b\\sqrt{1+[f'(x)]^2}\\,dx$, điều kiện đủ: $f\\in C^1[a,b]$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Bổ sung – Độ dài cung và diện tích mặt"
    },
    {
      "id": "kma-a1-ch3-f10207bdb06aef81",
      "deckId": "kma-a1-ch3-integrals",
      "front": "Diện tích mặt tạo bởi quay cung $y=f(x)$ quanh trục $Ox$ là gì?",
      "back": "$S=2\\pi\\int_a^b|f(x)|\\sqrt{1+[f'(x)]^2}\\,dx$, điều kiện đủ: $f\\in C^1[a,b]$.",
      "note": "Nguồn: Cong_thuc_tich_phan_Chuong_3_KMA.pdf · trang 6. C là hằng số tùy ý trong công thức nguyên hàm.",
      "tags": "KMA, A1, Chương 3, Bổ sung – Độ dài cung và diện tích mặt"
    },
    {
      "id": "kma-a1-ch2-taylor-01",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Công thức Taylor bậc $n$ tại $x_0$, đặt $h=x-x_0$, là gì?",
      "back": "$f(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(x_0)}{k!}h^k+R_n(x)$. Hàm $f$ đủ khả vi trong lân cận $x_0$; $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Công thức tổng quát · trang 1",
      "tags": "Taylor–Maclaurin, Công thức tổng quát"
    },
    {
      "id": "kma-a1-ch2-taylor-02",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Phần dư Peano trong Taylor bậc $n$ được viết thế nào?",
      "back": "$R_n(x)=o(h^n)$ khi $h=x-x_0\\to0$, tức $\\frac{R_n(x)}{h^n}\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Công thức tổng quát · trang 1",
      "tags": "Taylor–Maclaurin, Công thức tổng quát"
    },
    {
      "id": "kma-a1-ch2-taylor-03",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Phần dư Lagrange của Taylor bậc $n$ là gì?",
      "back": "$R_n(x)=\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}$, với $\\xi$ nằm giữa $x_0$ và $x$; $f$ đủ trơn đến cấp $n+1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Công thức tổng quát · trang 1",
      "tags": "Taylor–Maclaurin, Công thức tổng quát"
    },
    {
      "id": "kma-a1-ch2-taylor-04",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Nếu $|f^{(n+1)}(t)|\\le M$ trên đoạn nối $x_0$ và $x$, sai số Taylor được chặn thế nào?",
      "back": "$|R_n(x)|\\le\\frac{M|x-x_0|^{n+1}}{(n+1)!}$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Công thức tổng quát · trang 1",
      "tags": "Taylor–Maclaurin, Công thức tổng quát"
    },
    {
      "id": "kma-a1-ch2-taylor-05",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Công thức Maclaurin với phần dư Peano là gì?",
      "back": "$f(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(0)}{k!}x^k+o(x^n)$ khi $x\\to0$. Đây là Taylor tại $x_0=0$, với $f$ đủ khả vi.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Công thức tổng quát · trang 1",
      "tags": "Taylor–Maclaurin, Công thức tổng quát"
    },
    {
      "id": "kma-a1-ch2-taylor-06",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $\\frac1{1-x}$?",
      "back": "$\\frac1{1-x}=1+x+x^2+\\cdots+x^n+o(x^n)$ khi $x\\to0$, $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-07",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $e^x$?",
      "back": "$e^x=1+x+\\frac{x^2}{2!}+\\frac{x^3}{3!}+\\cdots+\\frac{x^n}{n!}+o(x^n)$ khi $x\\to0$, $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-08",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $\\ln(1+x)$?",
      "back": "$\\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}-\\cdots+(-1)^{n-1}\\frac{x^n}{n}+o(x^n)$ khi $x\\to0$, $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-09",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $\\cos x$?",
      "back": "$\\cos x=1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\cdots+(-1)^n\\frac{x^{2n}}{(2n)!}+o(x^{2n})$ khi $x\\to0$, $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-10",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $\\sin x$?",
      "back": "$\\sin x=x-\\frac{x^3}{3!}+\\frac{x^5}{5!}-\\cdots+(-1)^{n-1}\\frac{x^{2n-1}}{(2n-1)!}+o(x^{2n-1})$ khi $x\\to0$, $n\\ge1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-11",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Maclaurin tổng quát của $(1+x)^m$?",
      "back": "$(1+x)^m=1+mx+\\frac{m(m-1)}{2!}x^2+\\cdots+\\frac{m(m-1)\\cdots(m-n+1)}{n!}x^n+o(x^n)$ khi $x\\to0$, $n\\ge1$. $m\\in\\mathbb R$ cố định, $1+x>0$ gần $0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Sáu khai triển cơ bản · trang 1",
      "tags": "Taylor–Maclaurin, Sáu khai triển cơ bản"
    },
    {
      "id": "kma-a1-ch2-taylor-12",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\frac1{1+x}$ đến bậc $4$ tại $0$?",
      "back": "$\\frac1{1+x}=1-x+x^2-x^3+x^4+o(x^4)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-13",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\ln(1-x)$ đến bậc $4$ tại $0$?",
      "back": "$\\ln(1-x)=-x-\\frac{x^2}{2}-\\frac{x^3}{3}-\\frac{x^4}{4}+o(x^4)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-14",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\sqrt{1+x}$ đến bậc $4$ tại $0$?",
      "back": "$\\sqrt{1+x}=1+\\frac{x}{2}-\\frac{x^2}{8}+\\frac{x^3}{16}-\\frac{5x^4}{128}+o(x^4)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-15",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\frac1{\\sqrt{1+x}}$ đến bậc $3$ tại $0$?",
      "back": "$\\frac1{\\sqrt{1+x}}=1-\\frac{x}{2}+\\frac{3x^2}{8}-\\frac{5x^3}{16}+o(x^3)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-16",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\tan x$ đến bậc $5$ tại $0$?",
      "back": "$\\tan x=x+\\frac{x^3}{3}+\\frac{2x^5}{15}+o(x^5)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-17",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\arctan x$ đến bậc $5$ tại $0$?",
      "back": "$\\arctan x=x-\\frac{x^3}{3}+\\frac{x^5}{5}+o(x^5)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-18",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\arcsin x$ đến bậc $5$ tại $0$?",
      "back": "$\\arcsin x=x+\\frac{x^3}{6}+\\frac{3x^5}{40}+o(x^5)$ khi $x\\to0$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Khai triển bổ sung · trang 2",
      "tags": "Taylor–Maclaurin, Khai triển bổ sung"
    },
    {
      "id": "kma-a1-ch2-taylor-19",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển hàm hợp khi $u(x)\\to0$ bằng Maclaurin thế nào?",
      "back": "Thay $x$ bằng $u(x)$ trong khai triển thích hợp rồi giữ đến bậc cần tìm. Khi thay bằng $ax$, hệ số $a$ cũng phải nâng lên lũy thừa tương ứng.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-20",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $e^{2x}$ đến bậc $3$ khi $x\\to0$?",
      "back": "$e^{2x}=1+2x+2x^2+\\frac43x^3+o(x^3)$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-21",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\ln(1+x^2)$ đến bậc $4$ khi $x\\to0$?",
      "back": "$\\ln(1+x^2)=x^2-\\frac{x^4}{2}+o(x^4)$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-22",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển $\\sqrt{1-2x}$ đến bậc $3$ khi $x\\to0$?",
      "back": "$\\sqrt{1-2x}=1-x-\\frac{x^2}{2}-\\frac{x^3}{2}+o(x^3)$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-23",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khai triển Taylor của $\\ln(x+2)$ đến bậc $3$ tại $x_0=1$?",
      "back": "$\\ln(x+2)=\\ln3+\\frac{x-1}{3}-\\frac{(x-1)^2}{18}+\\frac{(x-1)^3}{81}+o((x-1)^3)$ khi $x\\to1$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-24",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Nếu $f(x)=a_0+a_1x+\\cdots+a_nx^n+o(x^n)$, tìm $f^{(n)}(0)$ thế nào?",
      "back": "$f^{(n)}(0)=n!a_n$, với $f$ đủ khả vi. Không quên hệ số $n!$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Hàm hợp và Taylor khác 0 · trang 2",
      "tags": "Taylor–Maclaurin, Hàm hợp và Taylor khác 0"
    },
    {
      "id": "kma-a1-ch2-taylor-25",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Khi tính giới hạn bằng khai triển, cần giữ đến bậc nào?",
      "back": "Giữ đến số hạng khác $0$ đầu tiên sau khi rút gọn. Nếu các hạng triệt tiêu, phải khai triển sâu hơn.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Ứng dụng giới hạn · trang 2",
      "tags": "Taylor–Maclaurin, Ứng dụng giới hạn"
    },
    {
      "id": "kma-a1-ch2-taylor-26",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Tính $\\displaystyle\\lim_{x\\to0}\\frac{e^x-e^{-x}-2x}{x-\\sin x}$.",
      "back": "$\\displaystyle\\lim_{x\\to0}\\frac{x^3/3+o(x^3)}{x^3/6+o(x^3)}=2$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Ứng dụng giới hạn · trang 2",
      "tags": "Taylor–Maclaurin, Ứng dụng giới hạn"
    },
    {
      "id": "kma-a1-ch2-taylor-27",
      "deckId": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "front": "Tính $\\displaystyle\\lim_{x\\to0}\\frac{\\ln(1+x^2)-\\sin^2x}{x^4}$.",
      "back": "$\\displaystyle\\lim_{x\\to0}\\frac{(x^2-x^4/2)-(x^2-x^4/3)+o(x^4)}{x^4}=-\\frac16$.",
      "note": "Nguồn: Tong_hop_Taylor_Maclaurin_KMA.pdf · Ứng dụng giới hạn · trang 2",
      "tags": "Taylor–Maclaurin, Ứng dụng giới hạn"
    },
    {
      "id": "materials-study-1",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "make time for",
      "back": "dành thời gian cho việc gì",
      "note": "I make time for a short walk after lunch. Hãy thay a short walk bằng thói quen của bạn.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-2",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "run out of",
      "back": "dùng hết, không còn",
      "note": "We've run out of milk. Phân biệt run out of milk với the milk has run out.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-3",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "take turns",
      "back": "thay phiên nhau",
      "note": "We take turns cooking dinner. Sau take turns có thể dùng động từ dạng -ing.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-4",
      "deckId": "c8cbd3ea-68ed-4592-bf8b-44f37663c0ee",
      "front": "keep in touch",
      "back": "giữ liên lạc",
      "note": "Let's keep in touch after the course. Dùng with trước người mình giữ liên lạc.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-5",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Một lập luận gồm những thành phần nào?",
      "back": "Tiền đề đưa ra lý do, kết luận là điều người nói muốn người nghe chấp nhận.",
      "note": "Trong “Đường còn ướt vì vừa mưa”, điều cần giải thích là đường còn ướt; lý do được nêu là vừa mưa.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-6",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Điều kiện cần khác điều kiện đủ ra sao?",
      "back": "Nếu A là điều kiện cần cho B, thiếu A thì không có B. Nếu A đủ cho B, có A thì có B.",
      "note": "Chia hết cho 4 đủ để số nguyên chia hết cho 2. Chiều ngược lại sai với số 6.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-7",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Phản ví dụ kiểm tra mệnh đề “mọi A đều là B” ra sao?",
      "back": "Chỉ cần một trường hợp là A nhưng không phải B để bác bỏ mệnh đề phổ quát.",
      "note": "Số 2 bác bỏ “mọi số nguyên tố đều lẻ”.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-8",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Một lập luận hợp lệ có bảo đảm kết luận đúng không?",
      "back": "Tính hợp lệ bảo đảm rằng nếu mọi tiền đề đúng thì kết luận phải đúng. Tiền đề vẫn cần được kiểm tra.",
      "note": "“Mọi chim đều biết bay; chim cánh cụt là chim” có dạng suy luận hợp lệ nhưng tiền đề đầu sai.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-9",
      "deckId": "dc02ac3b-4643-4644-bd8c-ba9efe6d6ee3",
      "front": "Nhận định mô tả khác nhận định chuẩn tắc thế nào?",
      "back": "Mô tả nói điều đang xảy ra; chuẩn tắc nêu điều nên làm hoặc tiêu chuẩn đánh giá.",
      "note": "“Thư viện đóng lúc sáu giờ” là mô tả. “Thư viện nên mở muộn hơn” cần lý do chuẩn tắc.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-10",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Trong Python, len([4, 4, 9]) trả về gì?",
      "back": "3. len đếm số phần tử, kể cả giá trị lặp.",
      "note": "Nếu muốn đếm số giá trị khác nhau trong ví dụ này, len(set([4, 4, 9])) trả về 2.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-11",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Vòng lặp for x in range(2, 5) lần lượt gán x bằng gì?",
      "back": "2, 3 và 4. Cận đầu được lấy, cận cuối bị loại.",
      "note": "Thử dự đoán range(5, 5): không có lần lặp nào.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-12",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Trong Python, vì sao nên dùng is None khi kiểm tra giá trị thiếu?",
      "back": "None là một đối tượng duy nhất; phép is kiểm tra đúng đối tượng đó.",
      "note": "if not x còn đúng khi x là 0 hoặc chuỗi rỗng, hai giá trị có thể hợp lệ.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-13",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Đường dẫn tương đối trong Linux được tính từ đâu?",
      "back": "Từ thư mục làm việc hiện tại của tiến trình.",
      "note": "Nếu đang ở /home/lan thì notes/day.txt trỏ tới /home/lan/notes/day.txt.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-14",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Trong SQL, WHERE và ORDER BY thực hiện hai việc gì?",
      "back": "WHERE lọc các dòng thỏa điều kiện; ORDER BY sắp xếp các dòng kết quả.",
      "note": "SELECT name FROM books WHERE year = 2025 ORDER BY name lấy tên sách năm 2025 theo thứ tự tên.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-15",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "COUNT(*) khác COUNT(email) ở điểm nào?",
      "back": "COUNT(*) đếm mọi dòng. COUNT(email) chỉ đếm các dòng có email khác NULL.",
      "note": "Trong ba dòng, nếu chỉ hai dòng có email thì hai kết quả lần lượt là 3 và 2.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-16",
      "deckId": "6141fd82-2a18-45d4-952e-bceaade059d7",
      "front": "Tìm kiếm nhị phân cần điều kiện gì ở dãy đầu vào?",
      "back": "Dãy phải được sắp theo cùng thứ tự với phép so sánh đang dùng.",
      "note": "Với [2, 5, 9, 14, 20], so sánh 14 với 9 cho phép bỏ nửa trái.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-17",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Diện tích hình thang được tính thế nào?",
      "back": "Lấy trung bình cộng hai đáy song song rồi nhân chiều cao vuông góc.",
      "note": "Hai đáy 4 và 8 cm, chiều cao 3 cm cho diện tích 18 cm².",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-18",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Tốc độ trung bình của cả hành trình tính thế nào?",
      "back": "Chia tổng quãng đường cho tổng thời gian, dùng cùng hệ đơn vị.",
      "note": "Đi 30 km trong 1 giờ rồi 30 km trong 2 giờ: tốc độ trung bình là 60/3 = 20 km/h.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-19",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Tăng một đại lượng 10% rồi giảm 10% thì giá trị cuối bằng bao nhiêu phần trăm ban đầu?",
      "back": "99%. Hai hệ số lần lượt là 1,1 và 0,9.",
      "note": "Từ 100 lên 110 rồi xuống 99. Hai tỉ lệ tính trên hai giá trị gốc khác nhau.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-20",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Khi nào có thể dùng công thức trung bình cộng có trọng số?",
      "back": "Khi các giá trị đóng góp với trọng số khác nhau; chia tổng các tích cho tổng trọng số khác 0.",
      "note": "Điểm 7 hệ số 1 và 9 hệ số 2 cho kết quả (7 + 18)/3 = 25/3.",
      "tags": "",
      "acceptedEnglish": ""
    },
    {
      "id": "materials-study-21",
      "deckId": "872982bc-cef8-4a1e-9759-706fe2851983",
      "front": "Xác suất của biến cố đối tính thế nào?",
      "back": "Lấy 1 trừ xác suất của biến cố ban đầu.",
      "note": "Nếu xác suất trời mưa là 0,3 thì xác suất không mưa là 0,7.",
      "tags": "",
      "acceptedEnglish": ""
    }
  ],
  "legacyDecks": [
    {
      "id": "e52d0066-a2bb-4485-82a0-e41e52572e6d",
      "name": "A1 KMA · C1.1 · Giới hạn dãy số",
      "targetId": "e52d0066-a2bb-4485-82a0-e41e52572e6d"
    },
    {
      "id": "15376562-fa69-4ea3-aa9b-a77bbe83046d",
      "name": "A1 KMA · C1.2 · Giới hạn hàm số",
      "targetId": "e52d0066-a2bb-4485-82a0-e41e52572e6d"
    },
    {
      "id": "0689b003-4314-4497-b6e9-d36bfa36ee25",
      "name": "A1 KMA · ★ C1.3 · Vô cùng bé và vô cùng lớn",
      "targetId": "e52d0066-a2bb-4485-82a0-e41e52572e6d"
    },
    {
      "id": "12f0dbe6-225b-42cb-8f35-0eaf57af9f85",
      "name": "A1 KMA · C1.4 · Hàm số liên tục",
      "targetId": "e52d0066-a2bb-4485-82a0-e41e52572e6d"
    },
    {
      "id": "9c71398e-d6f0-4dee-aba6-07e1a806b239",
      "name": "A1 KMA · C2.1 · Đạo hàm hàm hợp",
      "targetId": "9c71398e-d6f0-4dee-aba6-07e1a806b239"
    },
    {
      "id": "648ece1b-c4ce-419c-9e99-e58680fe7048",
      "name": "A1 KMA · C2.2 · Quy tắc và các dạng đạo hàm",
      "targetId": "9c71398e-d6f0-4dee-aba6-07e1a806b239"
    },
    {
      "id": "fa22961e-77ff-49fc-aebd-73fd4feb01d7",
      "name": "A1 KMA · C2.3 · Đạo hàm cấp cao",
      "targetId": "9c71398e-d6f0-4dee-aba6-07e1a806b239"
    },
    {
      "id": "915e8e83-5c21-447d-be79-4efe16923447",
      "name": "A1 KMA · ★ C2.4 · Biến đổi đại số và lượng giác",
      "targetId": "9c71398e-d6f0-4dee-aba6-07e1a806b239"
    },
    {
      "id": "68d941fc-8587-4757-8219-032fb9903582",
      "name": "A1 KMA · C2.5 · Vi phân",
      "targetId": "9c71398e-d6f0-4dee-aba6-07e1a806b239"
    }
  ]
};

export const publicCatalog={...baseCatalog,version:baseCatalog.version+1,decks:[...baseCatalog.decks,{
  id:'toeic650-topics',name:'TOEIC 650+ · Từ vựng theo chủ đề',subject:'Tiếng Anh',englishSide:'front',
  description:'Từ và cụm từ từ học liệu của cô Nhung Anna.'
}],cards:[...baseCatalog.cards,...toeicVocabulary]};
