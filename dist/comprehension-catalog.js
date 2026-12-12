// Original English practice written for Nhớ. Listening uses the device's English voice.
const choice=(prompt, options, answer, why)=>({type:'choice',prompt,options,answer,why});
const blank=(prompt, answers, why)=>({type:'blank',prompt,answers,why});
const listening=(id,level,title,transcript,questions,glossary)=>({id,kind:'listen',level,title,transcript,questions,glossary});
const reading=(id,level,title,paragraphs,questions,glossary,sample)=>({id,kind:'read',level,title,paragraphs,questions,glossary,sample});

const followUp = {
  "room-change": [
    "Nghe từ not khi người nói đính chính. Bạn nghe “Room sixteen, not sixty.” Hãy viết số phòng cần tới.",
    "16. Sixteen kết thúc bằng âm /n/; not loại bỏ phòng 60."
  ],
  "pickup": [
    "So sánh “by five” và “at five”. Nếu đến lúc 4:40, bạn đáp ứng yêu cầu nào?",
    "By five đặt hạn cuối nên 4:40 vẫn kịp. At five chỉ thời điểm hẹn cụ thể."
  ],
  "train-delay": [
    "Một hành khách nói “The train leaves in twenty minutes.” Lời này có chắc đúng từ thông báo không?",
    "Chưa chắc. Delayed by twenty minutes là muộn hơn lịch 20 phút. Phải biết giờ dự kiến mới tính được giờ khởi hành."
  ],
  "library-desk": [
    "Nghe lại đoạn đặt phòng. Đổi “from two until three” thành một câu nêu thời lượng mà vẫn giữ nguyên ý.",
    "The room is available for one hour. From ... until ... xác định hai đầu của cùng khoảng thời gian."
  ],
  "team-presentation": [
    "Trong cuộc họp khác, bạn nghe “The first two slides are ready, but the last one needs checking.” Viết một ghi chú bàn giao ngắn.",
    "Check slide three. Ghi việc còn phải làm; ready chỉ hai trang đầu."
  ],
  "market-pilot": [
    "Người bán nói “We took more money, but we also paid for extra staff.” Có thể kết luận lợi nhuận tăng không?",
    "Chưa. Doanh thu tăng nhưng chi phí cũng tăng. Cần so sánh phần chênh lệch sau khi trừ chi phí."
  ],
  "bus-note": [
    "Hãy viết hai dòng lịch để bạn khác không nhầm giờ hẹn với giờ xe chạy.",
    "6:45 – meet at the main gate. 7:00 – the bus leaves. Hai mốc cách nhau 15 phút."
  ],
  "repair-cafe": [
    "Một người mang đèn nhỏ đã đặt lịch. Họ nói “I'll definitely take it home fixed today.” Sửa câu này theo bài đọc.",
    "It may need a new part, so I might have to wait. Đặt được chỗ không bảo đảm có sẵn linh kiện."
  ],
  "quiet-hour": [
    "Một sinh viên đề xuất thêm giờ yên tĩnh buổi tối. Viết câu phân biệt kế hoạch với điều đã được xác nhận.",
    "The library will ask about an evening quiet hour; it hasn't introduced one yet. Ask whether chỉ việc thăm dò ý kiến."
  ],
  "heat-map": [
    "Hãy đặt tiêu đề bằng tiếng Anh cho bản đồ trước khi có kết quả đo lặp lại.",
    "Temperatures on ten walking routes on one afternoon. Tiêu đề nêu đúng mẫu và thời điểm, tránh coi một buổi đo là quy luật cả mùa."
  ],
  "remote-meetings": [
    "Theo chính sách mới, chọn kênh cho từng việc: báo đã sửa lỗi, rồi thảo luận hai phương án có ý kiến trái chiều.",
    "Ghi việc đã sửa trong written update. Quyết định cần nhiều góc nhìn phù hợp với live discussion."
  ],
  "reuse-policy": [
    "Viết một câu chỉ rõ hai bên đồng ý về quan sát nào và khác nhau ở kết luận nào.",
    "Both sides accept that fewer disposable cups were used, but they disagree on whether that finding warrants expansion. Giữ riêng số cốc và tác động môi trường tổng thể."
  ],
  "shop-bread": [
    "Khách muốn một chiếc mỗi túi. Hãy nói lại yêu cầu đó mà không dùng từ two.",
    "Could you put each roll in a separate bag, please? Each roll chỉ từng chiếc riêng lẻ."
  ],
  "hall-keys": [
    "Viết lời nhắn cho trưởng nhóm có buổi tập vào Chủ nhật, rồi thêm một câu cho buổi tập thứ Hai.",
    "Use the usual arrangement on Sunday. On Monday, sign the key out from the caretaker. From Monday đánh dấu thời điểm quy tắc mới bắt đầu."
  ],
  "survey-bias": [
    "Đề xuất một câu hỏi khảo sát có thể tiếp cận người mà phiếu trên xe bỏ sót.",
    "At the stop: How long have you been waiting, and what will you do if the bus doesn't come soon? Địa điểm và thời điểm hỏi quyết định ai có thể trả lời."
  ],
  "oral-history": [
    "Thay dòng chú thích “The witness admits responsibility” bằng một chú thích chỉ ghi nhận những gì nghe được.",
    "After the two questions, there is a pause and the interviewer repeats the question about the date. Miêu tả thứ tự âm thanh, tránh gán động cơ."
  ],
  "pool-sign": [
    "Một bạn đến lúc mười giờ mang theo khăn tắm. Hãy chỉ cho bạn ấy đúng hồ và chỗ lấy chìa khóa.",
    "Use the small pool. Get a locker key at the desk. Biển cho biết hồ lớn đóng cửa cả ngày."
  ],
  "seeds-return": [
    "Viết lại quy tắc trả hạt bằng một câu có if, rồi nói ai có thể giúp ích cả khi gieo thất bại.",
    "If your plants grow well, bring back some seeds. Người gieo không thành công có thể chia sẻ ghi chú để người sau tránh cùng khó khăn."
  ],
  "museum-label": [
    "Đổi “The family gave the bowl freely” thành một câu chỉ khẳng định điều cuốn sổ thực sự chứng minh.",
    "The donor's ledger describes the transfer as a gift. Câu mới quy ý kiến cho nguồn, để ngỏ mức độ tự nguyện."
  ],
  "cafe-hours": [
    "Khách đến 7:40 để ăn sáng và người có đơn bánh đến cùng lúc. Viết lời hướng dẫn riêng cho mỗi người.",
    "Breakfast starts at eight; please wait for the main door. If you ordered bread, collect it at the side door. Giờ nhận bánh là ngoại lệ có điều kiện."
  ],
  "funding-letter": [
    "Một báo cáo chỉ nêu tỉ lệ trúng bằng nhau giữa các trường. Viết một câu hỏi giúp phát hiện người bị bỏ sót.",
    "How many independent researchers heard about the draw and applied? Tỉ lệ trúng trong một nhóm không cho biết nhóm ngoài danh sách đã có cơ hội nộp đơn hay chưa."
  ],
  "clock-caption": [
    "Cụm “here” trong câu về việc giữ lại câu cũ thay đổi cách đọc thế nào? Hãy diễn đạt bằng một câu tiếng Anh.",
    "The sentence now illustrates a temptation to embellish rather than serving as evidence of the closing time. Người đọc đã nhìn thấy chứng cứ mâu thuẫn trước khi đọc lại lời kể."
  ],
  "quiet-donor": [
    "“The roof is paid for, so opening in winter costs us nothing.” Chỉ ra giả định ẩn và viết câu hỏi để kiểm tra.",
    "What would winter heating cost, and which budget would cover it? Tài trợ mái nhà chỉ giải quyết một khoản chi."
  ],
  "panel-footnote": [
    "Dùng hai mốc March và June để diễn đạt nhượng bộ của người nói mà không suy diễn ý định.",
    "A promise made in March could have been genuine even if the writer changed their mind in June. Giới hạn phạm vi thời gian khác với phủ nhận sự chân thành tại thời điểm ban đầu."
  ]
};

export const comprehensionLessons = [
  listening('room-change','A1','Đổi phòng học',[
    'The English class starts at nine fifteen in room twelve, not room twenty.'
  ],[
    blank('Điền giờ vừa nghe: The English class starts at ___.',['nine fifteen','nine-fifteen','9:15','9.15'],'Người nói dùng “nine fifteen”, tức 9 giờ 15.'),
    choice('Lớp học sẽ diễn ra ở đâu?',['Phòng 9','Phòng 12','Phòng 20'],1,'Cụm “in room twelve” chỉ phòng đúng. Room twenty là phòng bị loại trừ.')
  ],[['starts at','bắt đầu lúc'],['room','phòng']]),
  listening('pickup','A2','Dặn giờ lấy đồ',[
    'Please pick up your repaired laptop by five on Friday. Bring your receipt with you.'
  ],[
    blank('Điền thứ trong tuần: by five on ___.',['Friday'],'Câu đầu nhắc “on Friday”.'),
    choice('Bạn cần mang gì?',['Sạc máy','Giấy bảo hành','Biên nhận'],2,'“Bring your receipt” yêu cầu mang biên nhận.'),
    choice('“By five” ở đây có nghĩa gì?',['Muộn nhất lúc 5 giờ','Chỉ đúng lúc 5 giờ','Sau 5 giờ'],0,'“By” đặt hạn cuối, nên có thể đến sớm hơn.')
  ],[['pick up','đến lấy'],['receipt','biên nhận']]),
  listening('train-delay','B1','Thông báo trên sân ga',[
    'The train to Brighton is delayed by twenty minutes. Passengers with heavy luggage may use the lift near platform three.'
  ],[
    blank('Chuyến tàu bị trễ ___ phút. Gõ số hoặc từ tiếng Anh.',['twenty','20'],'Thông báo nói “delayed by twenty minutes”.'),
    choice('Thang máy ở đâu?',['Gần sân ga số 3','Gần quầy vé','Bên cạnh lối ra chính'],0,'Cụm “near platform three” cho biết vị trí của thang máy.'),
    choice('Thông báo hướng dẫn thêm cho ai?',['Người cần mua vé mới','Người có hành lý nặng','Người muốn đổi điểm đến'],1,'“Passengers with heavy luggage” là hành khách có hành lý nặng.')
  ],[['delayed','bị trễ'],['luggage','hành lý'],['platform','sân ga']]),
  listening('library-desk','A2','Mượn phòng học nhóm',[
    {speaker:'Student',text:'Can I book a study room for Thursday afternoon?'},
    {speaker:'Librarian',text:'We have a room from two until three. How many people are coming?'},
    {speaker:'Student',text:'Three of us. Do we need to bring anything?'},
    {speaker:'Librarian',text:'Just your student card. I will send you a confirmation today.'}
  ],[
    choice('Bạn sinh viên đang muốn làm gì?',['Đặt phòng học','Mượn giáo trình','Gia hạn thẻ thư viện'],0,'“Can I book a study room” là câu hỏi đặt phòng học.'),
    choice('Nhóm sẽ dùng phòng khi nào?',['Thứ Năm, 1–2 giờ chiều','Thứ Năm, 2–3 giờ chiều','Thứ Sáu, 2–3 giờ chiều'],1,'Student nói Thursday afternoon, Librarian trả lời “from two until three”.'),
    choice('Thư viện yêu cầu nhóm mang gì?',['Giấy xác nhận in sẵn','Máy tính cá nhân','Thẻ sinh viên'],2,'“Just your student card” cho biết chỉ cần thẻ sinh viên.')
  ],[['book a room','đặt phòng'],['confirmation','xác nhận']]),
  listening('team-presentation','B1','Chuẩn bị thuyết trình',[
    {speaker:'Kim',text:'Our presentation is on Tuesday. Have you finished the charts?'},
    {speaker:'Noah',text:'The first two are ready, but the last one still needs data from the survey.'},
    {speaker:'Kim',text:'I can send you the survey results tonight. Can we rehearse tomorrow morning?'},
    {speaker:'Noah',text:'I have a class then. Let us meet at lunchtime instead.'},
    {speaker:'Kim',text:'That works. I will book the small meeting room.'}
  ],[
    choice('Biểu đồ cuối còn thiếu gì?',['Tiêu đề','Dữ liệu khảo sát','Hình minh họa'],1,'Noah nói biểu đồ cuối “still needs data from the survey”.'),
    choice('Hai bạn chốt tập dượt lúc nào?',['Sáng mai','Tối nay','Giờ ăn trưa ngày mai'],2,'Noah đề nghị “at lunchtime instead” vì sáng mai có lớp và Kim đồng ý.'),
    choice('Kim sẽ làm việc nào?',['Gửi kết quả khảo sát và đặt phòng','Nhờ giảng viên dời lịch','Tự làm hết ba biểu đồ'],0,'Kim nhận gửi dữ liệu tối nay và đặt phòng nhỏ cho buổi tập.')
  ],[['survey results','kết quả khảo sát'],['rehearse','tập dượt'],['instead','thay vào đó']]),
  listening('market-pilot','B2','Thử nghiệm chợ cuối tuần',[
    {speaker:'Host',text:'The weekend market used to close at noon. Why did the organizers try staying open until three?'},
    {speaker:'Organizer',text:'Several neighbors work on Saturday mornings and told us they could not get here in time. We tried later hours for four weeks, but we did not ask every stall to stay.'},
    {speaker:'Host',text:'Did that make the trial easier?'},
    {speaker:'Organizer',text:'Yes. Half the sellers stayed, so we had enough variety without making everyone work longer. The first week was rainy and quiet. On the next two Saturdays, visitors bought more food after one than we expected.'},
    {speaker:'Host',text:'Will the hours change permanently?'},
    {speaker:'Organizer',text:'Not yet. We will compare sales and ask the sellers about costs before we decide.'}
  ],[
    choice('Lý do chính khiến ban tổ chức thử thay giờ là gì?',['Để phục vụ người bận sáng thứ Bảy','Để tránh thời tiết mùa mưa','Để buộc tất cả quầy mở lâu hơn'],0,'Người tổ chức nói một số hàng xóm làm việc sáng thứ Bảy và không kịp đến.'),
    choice('Câu nào mô tả đúng cách thử nghiệm?',['Chỉ quầy bán đồ ăn được tham gia','Khoảng một nửa số quầy ở lại','Mọi quầy ở lại đủ bốn tuần'],1,'“Half the sellers stayed” cho biết một nửa số người bán ở lại.'),
    choice('Có thể suy ra điều gì về quyết định cuối cùng?',['Doanh số tuần đầu đã quyết định kết quả','Thay đổi chắc chắn bị hủy','Họ cân nhắc cả doanh số lẫn chi phí người bán'],2,'Ban tổ chức sẽ so sánh doanh số và hỏi chi phí. Một vài buổi bán tốt chưa đủ để kết luận.')
  ],[['stall','quầy hàng'],['trial','đợt thử nghiệm'],['permanently','lâu dài']]),
  reading('bus-note','A1','Lời nhắn ở trạm xe buýt',[
    'Hi Linh, our bus leaves at seven. Please meet me at the main gate at six forty-five. Bring water and a jacket. We will buy lunch when we arrive.'
  ],[
    choice('Linh cần có mặt lúc mấy giờ?',['6:45','7:00','7:15'],0,'“Meet me … at six forty-five” là giờ gặp. 7:00 là giờ xe chạy.'),
    choice('Linh cần mang gì?',['Bữa trưa và ô','Nước và áo khoác','Vé xe và bữa sáng'],1,'Tin nhắn nêu “Bring water and a jacket”.')
  ],[['main gate','cổng chính'],['arrive','đến nơi']],'Linh should meet the writer at the main gate at 6:45 and bring water and a jacket.'),
  reading('repair-cafe','A2','Một buổi sửa đồ miễn phí',[
    'Every second Sunday, volunteers meet at the community center to help people repair broken items. Visitors can bring small lamps, clothes, or simple toys. Large appliances cannot be accepted because there is not enough space.',
    'The event is free, but you must book a time online. The volunteers show you how to fix the item yourself. Sometimes the item needs a new part, so it may not be repaired on the same day.'
  ],[
    choice('Mục đích chính của bài là gì?',['Quảng cáo bán đồ mới','Giới thiệu buổi sửa đồ cộng đồng','Hướng dẫn sửa một loại máy cụ thể'],1,'Cả hai đoạn giới thiệu sự kiện, đồ có thể mang và cách tham gia.'),
    choice('Khi nào một món đồ có thể chưa sửa xong trong ngày?',['Khi cần thay linh kiện','Khi người mang đến đã đặt chỗ','Khi đó là quần áo'],0,'Đoạn cuối nói có món cần linh kiện mới nên không sửa xong ngay.'),
    choice('Người đọc có thể mang thứ nào đến?',['Máy giặt','Tủ lạnh','Đèn nhỏ'],2,'Small lamps được chấp nhận, còn large appliances thì không.')
  ],[['volunteers','tình nguyện viên'],['repair','sửa chữa'],['appliances','thiết bị gia dụng']],'At a free repair event, volunteers show visitors how to fix small items. Visitors book first, and repairs that need new parts may take longer.'),
  reading('quiet-hour','B1','Một giờ yên tĩnh trong thư viện',[
    'A college library introduced a quiet hour from noon to one. During this hour, students could still use laptops, but they were asked to move group discussions to a different floor.',
    'At first, some students thought the change would make the library less welcoming. After a month, however, the number of visitors at lunchtime increased. Students who needed to talk continued using the group floor, while others said it had become easier to concentrate.',
    'The library plans to keep the quiet hour during exam season. Staff will then ask students whether another quiet hour in the evening would be useful.'
  ],[
    choice('Ý chính của bài là gì?',['Thư viện bỏ hoạt động nhóm','Thư viện thử chia không gian cho các nhu cầu học khác nhau','Sinh viên muốn cấm máy tính trong thư viện'],1,'Giờ yên tĩnh và tầng học nhóm cùng tồn tại, đáp ứng nhu cầu tập trung lẫn trao đổi.'),
    choice('Có thể suy ra vì sao số khách buổi trưa tăng?',['Giờ yên tĩnh phù hợp với một nhóm sinh viên','Thư viện bắt buộc tất cả sinh viên đến','Thư viện mở thêm tầng mới'],0,'Một số sinh viên nói họ tập trung dễ hơn, nên quy định có thể thu hút nhóm này.'),
    choice('Kế hoạch nào chưa được chốt?',['Giữ giờ yên tĩnh trong mùa thi','Cho phép dùng laptop','Thêm giờ yên tĩnh buổi tối'],2,'Nhân viên sẽ hỏi sinh viên trước khi mở thêm khung tối.')
  ],[['welcoming','tạo cảm giác được chào đón'],['concentrate','tập trung'],['exam season','mùa thi']],'The library tested a quiet hour while keeping a separate place for group work. Lunchtime visits increased, and staff plan to keep the trial during exams and ask about an evening slot.'),
  reading('heat-map','B2','Bản đồ điểm nóng đô thị',[
    'A neighborhood association gave ten volunteers small temperature sensors and asked them to walk different routes during the same afternoon. Their aim was to find uncomfortable places for people walking to shops or bus stops.',
    'The readings showed that the hottest places were not always the widest roads. Some narrow intersections had little shade and reflected heat from nearby windows. The group published a map and suggested adding shade at two bus stops.',
    'One resident argued that a single afternoon was too small a sample. The volunteers agreed. They called the map a starting point and planned to repeat the walks on several days before recommending more expensive changes.'
  ],[
    choice('Luận điểm chính của bài là gì?',['Cảm biến có thể giúp tìm vị trí cần cải thiện, nhưng cần thêm dữ liệu','Mọi đường rộng đều nóng hơn đường hẹp','Bản đồ nhiệt đã chứng minh mọi điểm dừng cần sửa ngay'],0,'Bài nêu ích lợi của lần đo đầu, rồi chỉ rõ giới hạn của dữ liệu và kế hoạch đo lại.'),
    choice('Người dân phản đối điều gì?',['Đo nhiệt độ trên đường hẹp','Mẫu đo chỉ diễn ra trong một buổi chiều','Dùng cảm biến để đo nhiệt'],1,'“A single afternoon was too small a sample” nói về độ nhỏ của mẫu.'),
    choice('“A starting point” thể hiện thái độ nào?',['Số liệu đã đầy đủ','Dự án đã thất bại','Kết quả sơ bộ còn cần kiểm tra'],2,'Nhóm xem bản đồ là bước đầu và dự định lặp lại phép đo.')
  ],[['shade','bóng râm'],['reflected heat','phản xạ nhiệt'],['sample','mẫu khảo sát']],'Volunteers mapped hot walking routes and identified two bus stops that might need shade. Because the data came from one afternoon, they plan to repeat the survey before proposing larger changes.'),
  reading('remote-meetings','B2','Giảm số buổi họp',[
    'A small company changed its weekly routine after employees complained that meetings interrupted their most productive hours. Teams replaced their Monday status meetings with short written updates. A live discussion was still available when a decision needed several viewpoints.',
    'Some managers worried that written updates would become another task to complete. To prevent that, the company asked people to use three short lines: what was done, what was next, and where help was needed.',
    'After six weeks, staff reported fewer interruptions, but some new employees missed informal conversations. The team therefore kept a short voluntary call for people who wanted to ask follow-up questions.'
  ],[
    choice('Công ty đã thay cuộc họp báo cáo thứ Hai bằng gì?',['Một cuộc gọi bắt buộc ngắn hơn','Cập nhật bằng văn bản ngắn','Bản ghi âm dài'],1,'Đoạn đầu nêu “short written updates”.'),
    choice('Cách tác giả trình bày kết quả có đặc điểm gì?',['Chỉ liệt kê lợi ích','Bác bỏ hoàn toàn cách làm mới','Nêu lợi ích và một bất lợi cần xử lý'],2,'Nhân viên ít bị gián đoạn hơn, nhưng người mới thiếu trao đổi không chính thức.'),
    choice('Vì sao công ty giữ cuộc gọi tự nguyện?',['Để người cần hỏi thêm vẫn trao đổi được','Để kiểm tra ai đọc bản cập nhật','Để thay lại toàn bộ văn bản'],0,'Câu cuối nói cuộc gọi dành cho những ai muốn hỏi tiếp.')
  ],[['viewpoints','quan điểm'],['voluntary','tự nguyện'],['follow-up questions','câu hỏi tiếp theo']],'The company reduced interruptions by replacing status meetings with short written updates. It still offered optional calls to preserve informal discussion for employees who needed it.'),
  reading('reuse-policy','C1','Thử nghiệm chương trình dùng cốc tái sử dụng',[
    'A café chain tested a deposit system for reusable cups in eight shops. Customers paid a small deposit when ordering a drink and could return the cup at any participating shop. The stated aim was to reduce single-use packaging without making it harder for people to buy drinks on the go.',
    'The company reported a sharp drop in the number of disposable cups used. A local environmental group welcomed the result but noted that the report did not include the resources used for washing and transporting the reusable cups. It also did not say how many customers made extra trips to return them.',
    'Both sides agreed that the trial offered useful evidence, but they differed on what it proved. The company regarded it as a reason to expand gradually. The group called for a longer trial with a broader measure of environmental impact before drawing conclusions about the program as a whole.'
  ],[
    choice('Nhận định nào được cả hai bên đồng ý?',['Thử nghiệm cung cấp bằng chứng hữu ích','Chương trình chắc chắn giảm tổng tác động môi trường','Cần dừng chương trình ngay'],0,'Câu đầu đoạn cuối nêu trực tiếp điểm đồng thuận, rồi phân biệt cách diễn giải.'),
    choice('Nhóm môi trường cho rằng báo cáo còn thiếu gì?',['Số cửa hàng và loại đồ uống','Chi phí rửa, vận chuyển và các chuyến trả cốc phát sinh','Thời gian từ khi chuỗi quán thành lập'],1,'Đoạn hai liệt kê phần tài nguyên và di chuyển thêm bị bỏ sót.'),
    choice('Tác giả muốn người đọc phân biệt điều gì?',['Tiền đặt cọc và giá đồ uống','Cốc có nắp và cốc không nắp','Giảm số cốc dùng một lần và giảm toàn bộ tác động môi trường'],2,'Kết quả cụ thể về cốc dùng một lần chưa trả lời câu hỏi rộng hơn về tác động tổng thể.')
  ],[['deposit','tiền đặt cọc'],['disposable','dùng một lần'],['drawing conclusions','đưa ra kết luận']],'The trial reduced disposable cup use, but the evidence does not yet measure the full environmental impact. The chain favors gradual expansion, while the environmental group wants a longer and broader study.'),
  listening("shop-bread", "A1", "Mua bánh", ["Two rolls, please. One is for my sister. Could you put them in two bags?"], [
    choice("Khách mua bao nhiêu bánh?", ["Một","Hai","Ba"], 1, "Two rolls là hai chiếc bánh mì nhỏ."),
    choice("Tại sao khách muốn hai túi?", ["Để chia cho em hoặc chị gái","Vì bánh to","Để đựng tiền"], 0, "One is for my sister giải thích việc chia túi.")
  ], [["roll","bánh mì nhỏ"]]),
  listening("hall-keys", "B2", "Bàn giao chìa khóa", ["We used to leave the hall key under the desk. From Monday the caretaker will sign it out to whoever is running the event. If your group meets on Sunday, the old arrangement still applies. Please pass that on; several people have already asked whether Sunday's rehearsal has been cancelled."], [
    choice("Ai nhận chìa từ thứ Hai?", ["Người tổ chức buổi sinh hoạt","Mọi người đến tập","Người cuối cùng rời phòng"], 0, "Whoever is running the event chỉ người phụ trách."),
    choice("Người nói ngầm đính chính điều gì?", ["Phòng sẽ đổi địa chỉ","Buổi tập Chủ nhật bị hủy","Nhóm chưa từng dùng phòng"], 1, "Buổi tập vẫn dùng quy trình cũ, tin về việc hủy là hiểu lầm.")
  ], [["sign out","ký nhận"]]),
  listening("survey-bias", "C1", "Điều trần về tuyến xe", ["When we say the new bus is popular, we mean that passengers on board rated it highly. Those who gave up waiting never saw our questionnaire. I wouldn't discard the findings, but I'd hesitate to use them to justify running fewer buses. For that decision we'd need to speak to people at the stops, including those who leave before a bus arrives."], [
    choice("Nhóm nào bị bỏ sót?", ["Tài xế","Người rời trạm trước khi xe đến","Hành khách đã lên xe"], 1, "Phiếu chỉ phát trên xe."),
    choice("Người nói ủng hộ quyết định nào?", ["Giảm chuyến ngay","Hủy toàn bộ khảo sát","Bổ sung khảo sát tại trạm trước khi quyết định"], 2, "Người nói giữ kết quả về hành khách nhưng yêu cầu mẫu rộng hơn cho quyết định giảm chuyến.")
  ], [["justify","làm căn cứ cho"]]),
  listening("oral-history", "C2", "Hai cách hiểu một khoảng lặng", ["The editor calls the pause in our recording an admission. That would be a neat ending, which is precisely why I'm wary of it. The witness had just been asked two questions in one breath. We can hear a chair move, then the interviewer starts again, this time asking only about the date. By all means leave the silence in. It's the caption beneath it that makes me uneasy."], [
    choice("Người nói muốn biên tập phần nào?", ["Xóa tiếng ghế","Sửa chú thích diễn giải khoảng lặng","Ghi âm lại nhân chứng"], 1, "Câu cuối đặt trọng tâm vào caption, còn leave the silence in giữ nguyên âm thanh."),
    choice("Vì sao cụm a neat ending mang ý dè dặt?", ["Một kết thúc trọn vẹn có thể hấp dẫn đến mức khiến ta bỏ qua cách hiểu khác","Người nói thích kết thúc có hậu","Nhân chứng đã xác nhận ngày"], 0, "Câu hỏi kép khiến khoảng lặng có nhiều cách hiểu. Sự gọn ghẽ của câu chuyện chưa chứng minh lời thú nhận.")
  ], [["in one breath","nói liền một hơi"]]),
  reading("pool-sign", "A1", "Biển ở hồ bơi", ["Small pool: open at ten. Big pool: closed today. Please bring a towel. You can get a locker key at the desk."], [
    choice("Hồ nào mở hôm nay?", ["Hồ nhỏ","Hồ lớn","Cả hai"], 0, "Small pool có giờ mở, big pool có chữ closed."),
    choice("Lấy chìa khóa ở đâu?", ["Bên ngoài","Tại quầy","Trong hồ"], 1, "At the desk là tại quầy.")
  ], [["locker key","chìa khóa tủ đồ"]], "The small pool opens at ten. Bring a towel and collect a key at the desk."),
  reading("seeds-return", "A2", "Thư viện hạt giống", ["Choose one packet of seeds and write your name in the green book. You can take the seeds home for free. At the end of summer, bring back a few new seeds if your plants grow well. If they don't grow, tell us what happened. Your notes can help the next gardener."], [
    choice("Người lấy hạt phải làm gì đầu tiên khi chọn gói?", ["Trả tiền","Ghi tên","Mang cây tới"], 1, "Write your name là chỉ dẫn khi chọn hạt."),
    choice("Nếu cây không mọc thì sao?", ["Báo lại trải nghiệm","Mua gói thay thế","Không được quay lại"], 0, "Ghi chú có ích cho người trồng sau.")
  ], [["packet","gói nhỏ"]], "Take one free packet and leave your name. Return seeds if possible, or share what happened."),
  reading("museum-label", "C2", "Ai đang kể câu chuyện?", ["The old label described a bowl as a gift to the collection. Its replacement retains the word gift, but puts it in quotation marks and attributes it to the donor's ledger. A visitor might reasonably ask whether the museum has discovered a different account. In fact, no new document has surfaced. What has changed is the status accorded to the old one: the ledger can tell us how a transaction was recorded, a narrower claim than telling us how freely it was made. The revised label restores a question without pretending to have answered it."], [
    choice("Dấu ngoặc kép làm gì?", ["Xác nhận cưỡng ép","Đặt cách gọi vào nguồn cụ thể","Phủ nhận tồn tại của sổ"], 1, "Cụm attributes it to xác định người dùng từ gift."),
    choice("Đâu là giới hạn của nhãn mới?", ["Chỉ chứng minh cách giao dịch được ghi lại","Đã xác minh sự tự nguyện","Đã tìm thấy lời kể độc lập"], 0, "Phần cuối phân biệt chứng cứ về cách ghi và chứng cứ về hoàn cảnh giao dịch.")
  ], [["ledger","sổ ghi giao dịch"]], "The new label identifies whose description survives while leaving the circumstances of transfer open."),
  reading("cafe-hours", "B1", "Đọc thông báo chuyển ca", ["During the winter, the café will open at eight instead of seven. The manager noticed that the first customers usually arrived after eight, while the team spent the early hour preparing food. Breakfast will still be served until eleven. Anyone who ordered bread in advance can collect it at the side door from half past seven."], [
    choice("Ai có thể ghé trước tám giờ?", ["Người đặt bánh trước","Mọi khách ăn sáng","Người mua cà phê mang đi"], 0, "Ngoại lệ chỉ dành cho người đã đặt bánh."),
    choice("Điều gì giữ nguyên?", ["Giờ mở cửa chính","Giờ kết thúc bữa sáng","Địa điểm lấy bánh đặt trước"], 1, "Still ... until eleven cho biết giờ kết thúc không đổi.")
  ], [["in advance","từ trước"]], "The café opens later in winter, but breakfast still ends at eleven. Customers with bread orders can collect them earlier at the side door."),
  reading("funding-letter", "C1", "Đọc thư của quỹ học bổng", ["The trustees welcome the proposal to award travel grants entirely by lottery. A draw would spare applicants the cost of preparing elaborate portfolios. Yet an apparently neutral draw can only be as inclusive as the pool of names it contains. When our pilot was advertised solely through university mailing lists, independent researchers rarely entered. Before drawing names again, we would fund outreach and publish the distribution of applications, as distinct from awards."], [
    choice("Tại sao bốc thăm vẫn có thể thiếu tính bao trùm?", ["Bốc thăm yêu cầu hồ sơ dài hơn","Người đủ điều kiện có thể chưa từng biết tới đợt tuyển","Tên người trúng đã được báo trước"], 1, "Pool of names giới hạn những người có cơ hội thực sự."),
    choice("Quỹ muốn công bố thông tin gì trước khi đánh giá tính công bằng?", ["Chi phí đi lại trung bình","Điểm học tập của người trúng","Phân bố người nộp hồ sơ"], 2, "Phân bố hồ sơ cho thấy ai đã tiếp cận được lời mời.")
  ], [["outreach","hoạt động tiếp cận cộng đồng"]], "The trustees see benefits in a lottery but want recruitment widened and the applicant pool described before the results are judged."),
  reading("clock-caption", "C2", "Theo dõi điểm nhìn trong hồi ký", ["My grandfather's clock, I wrote in the first draft, had stopped at the moment the factory closed. It was a sentence my editor liked enough to underline. In the photograph, however, the hands point to four on a bright morning; the closure notice was read at dusk. I have kept the sentence here, where its comfortable symmetry can no longer pass for testimony. The clock belonged to my grandfather. The timing belonged to the story I wanted to tell."], [
    choice("Người kể giữ câu cũ nhằm làm gì?", ["Bác bỏ việc nhà máy đóng cửa","Khẳng định đồng hồ ngừng đúng thời điểm","Cho thấy ký ức đã được uốn theo câu chuyện mong muốn"], 2, "Here chỉ bối cảnh mới, nơi mâu thuẫn đã được phơi bày."),
    choice("Cặp câu cuối tách biệt hai loại sở hữu nào?", ["Quyền sở hữu vật thật và việc tác giả tạo ra sự trùng hợp","Nhà máy và bức ảnh","Tác giả và biên tập viên"], 0, "The timing belonged to the story cho biết sự trùng khớp là sản phẩm kể chuyện.")
  ], [["testimony","lời chứng"]], "The writer preserves a disproved sentence to expose how an attractive symmetry distorted the account."),
  listening("quiet-donor", "C1", "Nhận định có điều kiện", ["The donor has offered to pay for the roof, provided we keep the hall open all winter. That sounds generous, and it is. But the grant covers the roof alone. Unless we can heat the building without cutting the youth programme, accepting it may actually leave us with fewer activities. Could we cost the winter opening before we put the offer to a vote?"], [
    choice("Điều gì có thể khiến khoản tài trợ giảm hoạt động?", ["Tiền sưởi lấy từ ngân sách chương trình trẻ","Nhà tài trợ đòi cắt chương trình trẻ","Mái không sửa được"], 0, "Người nói nêu nguy cơ tài chính, không quy điều kiện cắt chương trình cho nhà tài trợ."),
    choice("Người nói muốn làm gì ngay?", ["Từ chối tài trợ","Ước tính chi phí trước khi bỏ phiếu","Đóng cửa suốt mùa đông"], 1, "Cost dùng như động từ nghĩa là tính chi phí.")
  ], [["provided","với điều kiện"]]),
  listening("panel-footnote", "C2", "Nghe sự nhượng bộ trong tranh luận", ["You called my footnote a retreat. If by that you mean I've narrowed the dates for which the claim holds, fair enough. If you mean the later letters overturn the earlier ones, I'd want to know why a change of mind in June should make a promise made in March any less genuine at the time. We agree about the sequence. It's the work you're asking the sequence to do that I question."], [
    choice("Người nói chấp nhận nghĩa nào của retreat?", ["Phủ nhận lời hứa tháng Ba","Thu hẹp giai đoạn mà nhận định áp dụng","Đảo thứ tự sự kiện"], 1, "Narrowed the dates là phần người nói đồng ý."),
    choice("Câu cuối tranh luận về điều gì?", ["Việc có tồn tại chú thích","Ngày thực của các lá thư","Suy luận có thể rút ra từ trình tự sự việc"], 2, "Hai bên đồng ý về sequence nhưng bất đồng về sức chứng minh của nó.")
  ], [["overturn","bác bỏ hoặc làm thay đổi kết luận"]])
].map(lesson=>({...lesson,followUp:followUp[lesson.id]}));
