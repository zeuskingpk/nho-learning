const writing=(id,level,title,prompt,target,words,checklist,sample)=>({id,kind:'write',level,title,prompt,focus:target,words,checklist,model:sample});
const speaking=(id,level,title,prompt,model,focus,checklist)=>({id,kind:'speak',level,title,prompt,model,focus,checklist});

export const productionLessons=[
  writing('daily-routine','A1','Một ngày đi học','Viết 4–6 câu về một ngày đi học. Nhắc đến giờ bạn bắt đầu, một hoạt động ở trường và việc bạn làm sau giờ học.',
    'Hiện tại đơn. Gợi ý: usually, before class, after school.',[35,65],
    ['Mình đã nêu giờ và ít nhất hai hoạt động.','Động từ đúng với chủ ngữ, kể cả s/es.','Các câu có chủ ngữ, động từ và dấu kết câu.'],
    'I usually get up at six thirty. I have breakfast before class. My first lesson starts at eight. After school, I review my notes and go home.'),
  writing('weekend-place','A2','Giới thiệu một địa điểm','Viết một đoạn giới thiệu nơi bạn muốn dẫn một người bạn đi vào cuối tuần. Nêu địa điểm, một việc có thể làm và vì sao bạn thích nơi đó.',
    'There is/are, can, because. Gợi ý: nearby, relaxing, spend time.',[55,85],
    ['Câu đầu giới thiệu địa điểm.','Mình có một hoạt động cụ thể và một lý do.','Mình chọn đúng there is hoặc there are.'],
    'I would take my friend to the park near my home. There are several quiet paths, and we can rent bikes by the lake. I like the park because it feels peaceful even on busy weekends. We could go early and have breakfast nearby.'),
  writing('email-reschedule','B1','Email xin đổi lịch','Viết email cho giảng viên. Bạn không thể dự buổi trao đổi chiều thứ Năm. Giải thích ngắn lý do và đề xuất hai thời gian khác.',
    'Could we…?, Would either… work?, Thank you for…',[70,110],
    ['Mình nêu yêu cầu và lý do ngắn gọn.','Mình đề xuất đủ hai mốc thời gian.','Lời chào, câu nhờ và lời kết phù hợp với giảng viên.'],
    'Dear Professor Nguyen,\nI am writing to ask if we could move our meeting on Thursday afternoon. I have a class presentation at the same time. Would Friday morning or Monday afternoon work for you? If neither time is convenient, I am happy to suggest another option. Thank you for your understanding.\nBest regards,\nLinh'),
  writing('group-study','B2','Nêu quan điểm về học nhóm','Bạn thích học một mình hay học nhóm khi ôn thi? Viết một đoạn nêu lập trường, đưa một ví dụ cụ thể và thừa nhận một điểm mạnh của cách còn lại.',
    'Although, for example, however, therefore. Dùng một câu chủ đề rõ.',[100,155],
    ['Câu chủ đề nêu rõ quan điểm.','Ví dụ giải thích cho lập luận của mình.','Mình phản hồi một ưu điểm của cách còn lại.','Các từ nối thể hiện đúng quan hệ giữa các ý.'],
    'I prefer studying alone at the beginning of exam preparation because I can set my own pace. For example, when a calculus topic is difficult, I can spend extra time on it without delaying anyone else. Group study is useful, however, once I have reviewed the material. Explaining a solution to a friend reveals gaps that I might miss on my own. I therefore use individual study for the first review and group discussion for the final practice.'),
  writing('proposal','B2','Đề xuất cải thiện thư viện','Viết một đề xuất ngắn cho trường về không gian học. Nêu vấn đề, đề xuất một thay đổi có thể thử trong một tháng và cách đánh giá kết quả.',
    'We could…, I suggest…, To evaluate the trial…',[110,160],
    ['Vấn đề và đề xuất được mô tả cụ thể.','Giải pháp có thể làm thử trong một tháng.','Mình nêu ít nhất một cách đo kết quả.','Giọng văn nhất quán và lịch sự.'],
    'The library can be noisy when group discussions take place near individual desks. I suggest setting aside one room for group work for a month. Students could book it through the existing library calendar. To evaluate the trial, staff could compare occupancy in the quiet area and collect feedback from both groups. If students find the arrangement helpful and bookings are manageable, the library could keep the room available during exam season.'),
  speaking('word-stress','A1','Nhấn âm trong từ','Phát mẫu, rồi đọc lại từng từ. Lặp lại lần hai và làm rõ âm tiết được nhấn.',
    'Table. Begin. Important. I need an important document.',
    'So sánh âm đầu của table với âm thứ hai của begin và important.',
    ['Mình nghe rõ âm tiết nổi bật.','Các từ tách rõ, không bị nuốt âm cuối.']),
  speaking('leave-message','A2','Đọc lời nhắn','Nghe mẫu rồi đọc lời nhắn. Ngắt nhẹ sau lời chào và đọc rõ thời gian.',
    'Hi Mai. I will arrive around six fifteen. Could you meet me at the main gate?',
    'Chú ý nhịp ở “six fifteen” và ngữ điệu của câu hỏi cuối.',
    ['Mình nói rõ giờ hẹn.','Các chỗ ngắt làm câu dễ nghe.']),
  speaking('shadow-library','B1','Shadowing trong thư viện','Nghe một lượt để hiểu ý. Nghe lại và nói theo ngay sau từng cụm, rồi thu một lượt đọc riêng.',
    'I would like to book a study room for Friday afternoon. There will be three of us. Is there anything we need to bring?',
    'Bắt chước nhịp theo từng cụm “book a study room” và “Friday afternoon”.',
    ['Mình theo được nhịp của mẫu.','Chỗ cần nhấn nổi bật.','Mình phát âm rõ các âm cuối.']),
  speaking('missed-bus','B1','Hỏi đường khi trễ xe','Bạn vừa lỡ xe buýt. Nói lời mở đầu lịch sự, hỏi chuyến tiếp theo và hỏi nên chờ ở đâu.',
    'Excuse me, I just missed the bus to campus. When does the next one leave? Should I wait here or across the street?',
    'Nói đủ hai câu hỏi. Thử dùng cách nói của bạn sau một lượt nghe mẫu.',
    ['Mình nói rõ tình huống.','Mình hỏi đủ thời gian và địa điểm.','Người nghe có thể hiểu mà không cần nhìn chữ.']),
  speaking('recommend-place','B1','Giới thiệu nơi bạn thích','Nói khoảng 30–60 giây về một nơi bạn muốn giới thiệu cho bạn bè. Nêu nơi đó ở đâu, làm gì ở đó và vì sao đáng ghé.',
    'I would recommend the riverside park. It is a short walk from the station. You can rent a bike or sit by the water. I like going there in the evening because it is cooler and less crowded.',
    'Nói ý chính ngay đầu, sau đó thêm chi tiết. Dùng ví dụ riêng của bạn.',
    ['Mình giới thiệu rõ địa điểm.','Mình có hoạt động và lý do cụ thể.','Mình giữ nhịp đều và ngắt theo ý.']),
  speaking('give-opinion','B2','Trả lời câu hỏi quan điểm','Bạn có đồng ý rằng sinh viên nên làm việc bán thời gian không? Nêu ý kiến, lý do và một điều kiện hoặc hạn chế trong khoảng một phút.',
    'I think a part-time job can help students learn skills that a classroom cannot always teach. For instance, dealing with customers can improve communication. However, students should limit their working hours during exams so that their studies remain a priority.',
    'Phân biệt ý kiến, ví dụ và ý đối lập bằng cách ngắt nhẹ trước “for instance” và “however”.',
    ['Mình trả lời trực tiếp câu hỏi.','Mình đưa ví dụ để làm rõ lý do.','Mình nêu thêm điều kiện hoặc hạn chế.','Mình nói rõ các từ nối.'])
].map(item=>({...item,mode:item.kind==='write'?'Viết':({
  'word-stress':'Phát âm','leave-message':'Đọc thành tiếng','shadow-library':'Shadowing',
  'missed-bus':'Hội thoại','recommend-place':'Nói theo chủ đề','give-opinion':'Hỏi và đáp'
})[item.id]}));

export const productionById=new Map(productionLessons.map(lesson=>[lesson.id,lesson]));
