// Original English practice written for Nhớ. Listening uses the device's English voice.
const choice=(prompt, options, answer, why)=>({type:'choice',prompt,options,answer,why});
const blank=(prompt, answers, why)=>({type:'blank',prompt,answers,why});
const listening=(id,level,title,transcript,questions,glossary)=>({id,kind:'listen',level,title,transcript,questions,glossary});
const reading=(id,level,title,paragraphs,questions,glossary,sample)=>({id,kind:'read',level,title,paragraphs,questions,glossary,sample});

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
  ],[['deposit','tiền đặt cọc'],['disposable','dùng một lần'],['drawing conclusions','đưa ra kết luận']],'The trial reduced disposable cup use, but the evidence does not yet measure the full environmental impact. The chain favors gradual expansion, while the environmental group wants a longer and broader study.')
];
