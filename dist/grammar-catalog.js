// Each lesson has two separate kinds of retrieval practice. All questions and examples are authored for Nhớ.
const fix = (prompt, answer, why, example, alternatives=[]) => ({type:'correct',prompt,answer,why,example,alternatives});
const rewrite = (prompt, instruction, answer, why, example, alternatives=[]) => ({type:'rewrite',prompt,instruction,answer,why,example,alternatives});
const lesson = (id, group, title, concept, rule, use, examples, compare, mistake, recall, items) => ({
  id,group,title,concept,rule,use,examples,compare,mistake,recall,
  items:items.map((item,index)=>({...item,id:id+'-'+(index+1)}))
});

export const grammarLessons = [
  lesson('sentence','Nền tảng','Từ loại và trật tự câu',
    'Câu tiếng Anh thường cho biết ai hoặc cái gì làm gì. Danh từ gọi tên, động từ diễn tả hành động hoặc trạng thái, tính từ mô tả danh từ và trạng từ bổ nghĩa cho hành động.',
    'Chủ ngữ + động từ + tân ngữ (nếu có). Tính từ thường đứng trước danh từ hoặc sau động từ nối như be, seem, look.',
    'Xác định chủ ngữ và động từ trước, sau đó mới thêm người, vật, thời gian hoặc nơi chốn.',
    ['The new app saves time.','The instructions look useful.'],
    'Câu với động từ nội động có thể không có tân ngữ: The baby sleeps.',
    'She English studies. → She studies English.',
    'Trong “The new app saves time”, từ nào là chủ ngữ, động từ và tân ngữ?',[
    fix('The team the report checks.','The team checks the report.','Tân ngữ the report đứng sau động từ checks.','The manager reads the email.'),
    rewrite('The guide is useful.','Bắt đầu bằng “It is a…” và đưa useful vào trước guide.','It is a useful guide.','Khi mô tả một danh từ ngay trong cụm danh từ, đặt tính từ trước danh từ.','It is a short guide.')
  ]),
  lesson('nouns','Nền tảng','Danh từ đếm được và mạo từ',
    'Danh từ đếm được số ít thường cần từ hạn định như a, an, the hoặc my. Danh từ không đếm được như advice không nhận a/an trực tiếp.',
    'a/an + danh từ đếm được số ít; the + đối tượng đã xác định; a piece of + danh từ phù hợp như advice.',
    'Dùng a/an khi nhắc đến một thành viên chưa xác định. Dùng the khi người nghe xác định được đối tượng.',
    ['I received an email. The email was brief.','She gave me some advice.'],
    'Chọn a/an theo âm đầu: a university nhưng an hour.',
    'She gave me an advice. → She gave me some advice.',
    'Vì sao “an hour” dùng an?',[
    fix('It took a hour to finish.','It took an hour to finish.','Hour bắt đầu bằng âm nguyên âm vì h không được phát âm.','We waited for an hour.'),
    rewrite('She gave me some advice.','Dùng “a piece of” để nói cô ấy cho một lời khuyên.','She gave me a piece of advice.','Piece là danh từ đếm được, còn advice giữ nguyên.','I needed a piece of information.')
  ]),
  lesson('pronouns','Nền tảng','Đại từ, tính từ và trạng từ',
    'Đại từ thay danh từ. Hình thức của đại từ phụ thuộc vào vai trò trong câu. Tính từ mô tả người hoặc vật, trạng từ thường nói hành động diễn ra thế nào.',
    'I/he/she/we/they làm chủ ngữ; me/him/her/us/them làm tân ngữ. Tính từ sau be; trạng từ sau động từ thường hoặc tân ngữ.',
    'Dùng đại từ khi người đọc biết rõ bạn đang nói đến ai hoặc vật gì.',
    ['He thanked her.','The room was quiet. She spoke quietly.'],
    'Her có thể đứng trước danh từ (her book) hoặc làm tân ngữ (I called her).',
    'She spoke quiet. → She spoke quietly.',
    'Đổi “I helped Minh and Lan” bằng một đại từ.',[
    fix('The tutor called we after class.','The tutor called us after class.','Sau called, cần đại từ tân ngữ us.','The tutor emailed them.'),
    rewrite('Lan is a careful driver.','Giữ ý và bắt đầu bằng “Lan drives…”.','Lan drives carefully.','Carefully mô tả cách thực hiện hành động drives.','He answers carefully.')
  ]),
  lesson('prepositions','Nền tảng','Giới từ và liên từ',
    'Giới từ nối thông tin thời gian, nơi chốn với phần còn lại của câu. Liên từ nối ý, thường giữa các vế câu.',
    'at + giờ; on + ngày; in + tháng/năm. because + mệnh đề chỉ lý do; because of + cụm danh từ.',
    'Chọn giới từ theo cụm, rồi xác định phần sau because có chủ ngữ và động từ hay là một cụm danh từ.',
    ['We meet at seven on Monday.','We stayed inside because it was raining.'],
    'Because it rained và because of the rain đều nêu lý do, nhưng có cấu trúc khác nhau.',
    'I work in Monday. → I work on Monday.',
    'Sau because of có thể viết “it was raining” nguyên dạng không?',[
    fix('The lesson starts on 8 a.m.','The lesson starts at 8 a.m.','Với một giờ cụ thể, dùng at.','The bus leaves at noon.'),
    rewrite('The match was canceled because it rained heavily.','Dùng “because of the heavy rain”.','The match was canceled because of the heavy rain.','Because of đứng trước cụm danh từ the heavy rain.','We left early because of the storm.',['The match was cancelled because of the heavy rain.'])
  ]),
  lesson('present-simple','Các thì','Hiện tại đơn và hòa hợp chủ ngữ',
    'Hiện tại đơn diễn tả thói quen, lịch trình hoặc sự thật. Động từ cần hòa hợp với chủ ngữ.',
    'He/she/it + V-s/es; phủ định: do/does not + V; câu hỏi: Do/Does + chủ ngữ + V?',
    'Tìm chủ ngữ chính của câu trước khi chọn dạng động từ.',
    ['Lan checks her email every morning.','Does Lan check her email every morning?'],
    'He works là khẳng định; He does not work dùng work vì does đã mang dấu hiệu ngôi.',
    'She does not works here. → She does not work here.',
    'Vì sao “Does she live here?” dùng live?',[
    fix('My brother study English every night.','My brother studies English every night.','My brother là ngôi ba số ít. Study đổi y thành ies.','She studies in the library.'),
    rewrite('She walks to school.','Đổi thành câu hỏi Yes/No.','Does she walk to school?','Dùng Does và trả walks về walk.','Does he walk to work?')
  ]),
  lesson('present-continuous','Các thì','Hiện tại tiếp diễn',
    'Hiện tại tiếp diễn mô tả việc đang xảy ra hoặc tình huống tạm thời.',
    'am/is/are + V-ing. Phủ định thêm not sau be.',
    'Dùng khi nói việc ở ngay thời điểm nói, hoặc diễn ra quanh giai đoạn hiện tại.',
    ['I am reading now.','We are staying with friends this week.'],
    'She works from home thường xuyên; She is working from home today chỉ nói hôm nay.',
    'I am know the answer. → I know the answer.',
    '“I study English” và “I am studying English” nhấn mạnh điều gì khác nhau?',[
    fix('She is check the answer now.','She is checking the answer now.','Sau is trong thì này cần checking.','He is checking the timetable.'),
    rewrite('They are waiting outside.','Đổi thành câu hỏi Yes/No.','Are they waiting outside?','Đảo are lên trước chủ ngữ.','Are you waiting for the bus?')
  ]),
  lesson('present-perfect','Các thì','Hiện tại hoàn thành',
    'Hiện tại hoàn thành liên hệ việc trong quá khứ với hiện tại, như trải nghiệm hoặc việc vẫn đang tiếp diễn.',
    'have/has + phân từ hai. Since + mốc bắt đầu; for + khoảng thời gian.',
    'Dùng khi kết quả, trải nghiệm, hoặc khoảng thời gian kéo dài đến hiện tại là trọng tâm.',
    ['I have lost my keys.','She has lived here since 2020.'],
    'I lost my keys yesterday có mốc thời gian quá khứ đã kết thúc, nên dùng quá khứ đơn.',
    'I have seen him yesterday. → I saw him yesterday.',
    'Tại sao “since last June” và “for three months” dùng hai giới từ khác nhau?',[
    fix('She has lived here since three years.','She has lived here for three years.','Three years là khoảng thời gian nên đi với for.','We have worked here for a month.'),
    rewrite('Lan began living in Hanoi in 2020 and still lives there.','Dùng hiện tại hoàn thành và “since 2020”.','Lan has lived in Hanoi since 2020.','Has lived nối mốc bắt đầu trong quá khứ với hiện tại.','Nam has lived here since 2021.')
  ]),
  lesson('perfect-continuous','Các thì','Hiện tại hoàn thành tiếp diễn',
    'Thì này nhấn vào quá trình hoặc thời lượng của hoạt động bắt đầu trước hiện tại.',
    'have/has been + V-ing.',
    'Dùng khi muốn nói hoạt động kéo dài đến bây giờ hoặc vừa dừng và vẫn thấy dấu hiệu.',
    ['I have been studying for two hours.','It has been raining all morning.'],
    'I have written three pages nhấn kết quả; I have been writing for two hours nhấn thời lượng.',
    'She has studying for an hour. → She has been studying for an hour.',
    'Nếu muốn nhấn mạnh đã hoàn thành ba trang, chọn thì nào?',[
    fix('He has been work since noon.','He has been working since noon.','Sau has been cần V-ing trong thì hoàn thành tiếp diễn.','She has been cooking since noon.'),
    rewrite('I started waiting an hour ago and I am still waiting.','Dùng “have been” và “for an hour”.','I have been waiting for an hour.','Cấu trúc have been waiting mô tả hành động kéo dài đến hiện tại.','I have been reading for an hour.')
  ]),
  lesson('past','Các thì','Quá khứ đơn và quá khứ tiếp diễn',
    'Quá khứ đơn kể việc đã kết thúc. Quá khứ tiếp diễn đặt cảnh cho một hành động đang diễn ra tại một thời điểm trong quá khứ.',
    'Quá khứ đơn: V2/ed. Quá khứ tiếp diễn: was/were + V-ing.',
    'Dùng quá khứ tiếp diễn cho hành động nền và quá khứ đơn cho sự kiện chen vào.',
    ['I was studying when the lights went out.','She left at six yesterday.'],
    'Mệnh đề sau when không tự quyết định thì. Chọn thì theo ý đang kể.',
    'Did she went home? → Did she go home?',
    'Trong câu ví dụ về mất điện, hành động nền là gì?',[
    fix('He did not went to class yesterday.','He did not go to class yesterday.','Did đã mang thì quá khứ. Động từ sau did not trở về nguyên mẫu.','She did not take the bus.',['He didn’t go to class yesterday.']),
    rewrite('I was cooking. The phone rang during that time.','Ghép thành một câu bắt đầu bằng “I was cooking when…”.','I was cooking when the phone rang.','Was cooking là hoạt động nền; rang là sự kiện chen vào.','I was sleeping when the alarm rang.')
  ]),
  lesson('past-perfect','Các thì','Quá khứ hoàn thành',
    'Quá khứ hoàn thành cho biết một việc xảy ra trước một mốc hoặc việc khác trong quá khứ.',
    'had + phân từ hai.',
    'Dùng khi muốn làm rõ thứ tự của hai việc quá khứ.',
    ['The train had left by the time we arrived.','She had finished the report before the meeting began.'],
    'Nếu thứ tự đã rõ nhờ after hoặc before, quá khứ đơn đôi khi cũng đủ. Bài tập yêu cầu dùng had để luyện cấu trúc.',
    'She had went home. → She had gone home.',
    'Trong “The train had left by the time we arrived”, việc nào xảy ra trước?',[
    fix('They had finished the work before we arrive yesterday.','They had finished the work before we arrived yesterday.','Mốc đến cũng ở quá khứ, nên dùng arrived.','I had eaten before she arrived.'),
    rewrite('We arrived. The train had already left.','Ghép câu, bắt đầu bằng “By the time we arrived,…”.','By the time we arrived, the train had already left.','Had left đặt sự kiện tàu rời đi trước lúc đến.','By the time I called, she had already left.')
  ]),
  lesson('future','Các thì','Will, going to và kế hoạch tương lai',
    'Tiếng Anh diễn đạt tương lai theo ý định và mức độ sắp xếp của sự việc.',
    'will + V; am/is/are going to + V; hiện tại tiếp diễn cho sắp xếp đã định.',
    'Will thường dùng cho quyết định tại lúc nói hoặc lời hứa. Going to thường dùng cho ý định có trước hoặc dự đoán có dấu hiệu.',
    ['I will help you.','Look at those clouds. It is going to rain.'],
    'The train leaves at six nói lịch trình. We are meeting at six nói cuộc hẹn đã sắp xếp.',
    'She will to call. → She will call.',
    'Nếu nhìn thấy mây đen và dự đoán mưa, cấu trúc nào phù hợp?',[
    fix('They are going visit us tomorrow.','They are going to visit us tomorrow.','Cấu trúc ý định tương lai cần going to + nguyên mẫu.','We are going to travel next month.'),
    rewrite('I promise to call you tonight.','Dùng “will” để diễn đạt lời hứa.','I will call you tonight.','Will diễn đạt lời hứa được đưa ra lúc nói.','I will send the file tonight.',["I'll call you tonight."])
  ]),
  lesson('passive','Cấu trúc nâng cao','Câu bị động',
    'Câu bị động đưa người hoặc vật chịu tác động lên làm chủ ngữ.',
    'Chủ ngữ mới + be theo thì + phân từ hai (+ by + người thực hiện).',
    'Dùng khi tác nhân không rõ, không quan trọng hoặc bạn muốn nhấn vào kết quả.',
    ['The report was sent yesterday.','The rooms are cleaned every morning.'],
    'Giữ đúng thì của câu chủ động. “Sent” là quá khứ đơn nhưng “was sent” là bị động quá khứ đơn.',
    'The file was send yesterday. → The file was sent yesterday.',
    'Chuyển “They clean this room every day” sang bị động.',[
    fix('The books were deliver yesterday.','The books were delivered yesterday.','Sau were trong câu bị động cần delivered ở dạng phân từ hai.','The parcels were delivered this morning.'),
    rewrite('The team completed the project yesterday.','Bắt đầu bằng “The project” và giữ tác nhân với by.','The project was completed by the team yesterday.','Project nhận tác động. Was completed giữ nguyên thì quá khứ.','The report was checked by the team last night.',['The project was completed yesterday by the team.'])
  ]),
  lesson('conditionals','Cấu trúc nâng cao','Câu điều kiện',
    'Câu điều kiện nối một giả định với hệ quả. Dạng động từ cho thấy sự việc có thể xảy ra hay chỉ là giả định.',
    'Loại 1: if + hiện tại đơn, will + V. Loại 2: if + quá khứ đơn, would + V. Loại 3: if + had + V3, would have + V3.',
    'Loại 1 cho khả năng tương lai, loại 2 cho giả định hiện tại hoặc tương lai, loại 3 để nhìn lại một quá khứ khác thực tế.',
    ['If it rains, we will stay home.','If I had more time, I would learn French.'],
    'If I had money ở loại 2 dùng had như quá khứ của have. If I had saved money ở loại 3 dùng had làm trợ động từ.',
    'If it will rain, we will stay home. → If it rains, we will stay home.',
    'Điều kiện loại 2 và loại 3 khác nhau về thời điểm giả định thế nào?',[
    fix('If she has time tomorrow, she would help us.','If she has time tomorrow, she will help us.','Vế if dùng has trong điều kiện có khả năng xảy ra, nên vế chính dùng will.','If he arrives early, he will call.',['If she had time tomorrow, she would help us.']),
    rewrite('I do not have enough money, so I cannot buy the laptop.','Viết giả định loại 2 bắt đầu bằng “If I had enough money,…”.','If I had enough money, I could buy the laptop.','Could ở vế chính diễn tả khả năng trong giả định.','If I had a bike, I could get there faster.')
  ]),
  lesson('relative','Cấu trúc nâng cao','Mệnh đề quan hệ',
    'Mệnh đề quan hệ thêm thông tin về danh từ đứng trước.',
    'who cho người; which cho vật; that thường dùng trong mệnh đề xác định. Mệnh đề bổ sung dùng dấu phẩy và không dùng that.',
    'Dùng mệnh đề xác định để chỉ rõ đối tượng. Dùng mệnh đề bổ sung để thêm thông tin về đối tượng đã rõ.',
    ['The woman who called me is my tutor.','My laptop, which is old, still works.'],
    'Dấu phẩy có thể đổi nghĩa: “my sisters who live here” chỉ nhóm sống ở đây, còn “my sisters, who live here” bổ sung rằng tất cả các chị em sống ở đây.',
    'My phone, that is new, works well. → My phone, which is new, works well.',
    'Khi nào cần dấu phẩy trước mệnh đề quan hệ?',[
    fix('The man which lives next door is a teacher.','The man who lives next door is a teacher.','Man chỉ người, nên dùng who hoặc that trong mệnh đề này.','The student who helped me is here.',['The man that lives next door is a teacher.']),
    rewrite('I bought a book. It explains grammar clearly.','Ghép câu và dùng “that” để bổ nghĩa cho book.','I bought a book that explains grammar clearly.','That thay it, nên không lặp lại đại từ it.','I found an article that explains the rule.')
  ]),
  lesson('reported','Cấu trúc nâng cao','Câu tường thuật',
    'Câu tường thuật kể lại lời người khác, có thể cần đổi đại từ và thì theo góc nhìn của người kể.',
    'said (that) + mệnh đề; told + người nghe + (that) + mệnh đề.',
    'Khi động từ tường thuật ở quá khứ và lời nói thuộc bối cảnh quá khứ, thường lùi thì.',
    ['She said that she was tired.','He told me that he had finished.'],
    'Say không đi trực tiếp với người nghe. Dùng say to someone hoặc tell someone.',
    'He said me the news. → He told me the news.',
    '“She said me” sai tại sao?',[
    fix('Anna told that she was busy.','Anna said that she was busy.','Không có tân ngữ chỉ người nghe, nên dùng said.','Lan said that she was ready.',['Anna said she was busy.']),
    rewrite('Lan said, “I am tired.”','Tường thuật sau đó và bắt đầu bằng “Lan said”.','Lan said that she was tired.','I chuyển thành she; am lùi thành was theo bối cảnh yêu cầu.','Nam said that he was tired.',['Lan said she was tired.'])
  ]),
  lesson('modals','Cấu trúc nâng cao','Động từ khuyết thiếu',
    'Modal thể hiện khả năng, lời khuyên, nghĩa vụ hoặc mức độ chắc chắn.',
    'can/could/should/must + động từ nguyên mẫu không to.',
    'Dùng should cho lời khuyên, must cho yêu cầu mạnh, can cho khả năng hoặc cho phép.',
    ['You should review the notes.','Students must show their ID.'],
    'Must not là không được làm. Do not have to là không bắt buộc.',
    'She can to swim. → She can swim.',
    '“You must not go” và “You do not have to go” khác nhau thế nào?',[
    fix('You should to rest today.','You should rest today.','Should đi với nguyên mẫu không to.','You should drink some water.'),
    rewrite('It is not necessary to bring a laptop.','Bắt đầu bằng “You do not have to…”.','You do not have to bring a laptop.','Do not have to cho phép mang hoặc không, vì đó không phải yêu cầu.','You do not have to leave early.',["You don't have to bring a laptop."])
  ]),
  lesson('verb-patterns','Cấu trúc nâng cao','V-ing và to + động từ',
    'Động từ đứng trước chi phối dạng của động từ theo sau. Một số cặp đổi dạng còn đổi nghĩa.',
    'enjoy, avoid, finish + V-ing; want, decide, hope + to + V.',
    'Học mỗi động từ kèm cấu trúc và một ví dụ thực tế.',
    ['I enjoy reading.','She decided to stay.'],
    'Stop smoking là ngừng hút thuốc. Stop to rest là dừng việc đang làm để nghỉ.',
    'She enjoys to read. → She enjoys reading.',
    '“Stop writing” và “Stop to write” diễn tả hai việc gì?',[
    fix('I enjoy to listen to music.','I enjoy listening to music.','Enjoy nhận dạng V-ing, nên dùng listening.','He enjoys cooking.'),
    rewrite('She made a decision to leave early.','Rút gọn, bắt đầu bằng “She decided…”.','She decided to leave early.','Decide đi với to + nguyên mẫu.','They decided to wait.')
  ]),
  lesson('comparisons','Cấu trúc nâng cao','So sánh hơn và so sánh nhất',
    'So sánh hơn đối chiếu hai đối tượng. So sánh nhất chọn đối tượng nổi bật trong một nhóm.',
    'adj-er/more + adj + than; the adj-est/the most + adj; as + adj + as.',
    'Tính từ ngắn thường thêm er/est; tính từ dài thường dùng more/most. Có dạng bất quy tắc như good → better → best.',
    ['This bag is lighter than that one.','It is the most useful book in the set.'],
    'Better đã là so sánh hơn. Không thêm more trước better.',
    'This phone is more cheaper. → This phone is cheaper.',
    'Giải thích vì sao “more interesting” và “lighter” có cách tạo khác nhau.',[
    fix('This route is more shorter than the old one.','This route is shorter than the old one.','Short dùng shorter, không thêm more.','The new lesson is shorter than the first one.'),
    rewrite('The blue bag is lighter than the red bag.','Bắt đầu bằng “The red bag” và dùng “heavier”.','The red bag is heavier than the blue bag.','Đổi vị trí hai đối tượng và dùng tính từ theo chiều ngược lại.','The red box is heavier than the green box.')
  ]),
  lesson('emphasis','Cấu trúc nâng cao','Đảo ngữ, giả định và câu phức',
    'Một số cấu trúc nâng cao thay đổi trật tự câu hoặc dùng nguyên mẫu để nhấn mạnh ý.',
    'Never/Rarely + trợ động từ + chủ ngữ + động từ. Suggest that + chủ ngữ + V nguyên mẫu là một mẫu giả định. Although + chủ ngữ + động từ.',
    'Đảo ngữ sau trạng từ phủ định đầu câu thường trang trọng. Với câu phức, xác định vế chính và vế phụ trước.',
    ['Never have I seen such a crowd.','The teacher suggested that he take a break.'],
    'Although it was late, we continued dùng although để nối ý. Không cần thêm but ở vế chính.',
    'Although it was late, but we continued. → Although it was late, we continued.',
    'Tại sao đảo have lên trước I trong “Never have I seen…”?',[
    fix('Although it was cold, but we went outside.','Although it was cold, we went outside.','Although đã tạo quan hệ nhượng bộ giữa hai vế, nên bỏ but.','Although it was late, we kept working.',['We went outside although it was cold.']),
    rewrite('I have never seen a view like this.','Đặt “Never” đầu câu để nhấn mạnh.','Never have I seen a view like this.','Sau Never đầu câu, đảo trợ động từ have lên trước chủ ngữ.','Rarely have I seen such a clear sky.'),
    rewrite('The tutor said he should take a break.','Viết lại bắt đầu bằng “The tutor suggested that he…” và dùng dạng giả định nguyên mẫu.','The tutor suggested that he take a break.','Trong mẫu giả định này, take giữ dạng nguyên mẫu dù chủ ngữ là he.','The teacher suggested that she review the notes.')
  ]),
  lesson('practical','Tiếng Anh thực tế','Câu tự nhiên và mức độ trang trọng',
    'Chọn cách nói dựa vào quan hệ với người nghe và mục đích câu, nhất là khi yêu cầu người khác làm gì.',
    'Can you + V? là cách hỏi trực tiếp; Could you please + V? thường mềm và lịch sự hơn.',
    'Trong email công việc hoặc khi nhờ người chưa thân, dùng câu lịch sự và nêu rõ việc cần làm.',
    ['Could you please send the file today?','Thanks for your help.'],
    '“Send me the file” là mệnh lệnh. “Could you please send me the file?” là một lời nhờ lịch sự.',
    'Could you to send the file? → Could you send the file?',
    'Viết một câu lịch sự để nhờ người khác nhắc lại thông tin.',[
    fix('Could you to repeat the question?','Could you repeat the question?','Sau could, dùng repeat không có to.','Could you check the address?'),
    rewrite('Send me the file today.','Đổi sang lời nhờ lịch sự bắt đầu bằng “Could you please…”.','Could you please send me the file today?','Could you please giữ nội dung yêu cầu và làm câu phù hợp hơn trong công việc.','Could you please send me the receipt?')
  ])
];

export const grammarItems = grammarLessons.flatMap(lesson=>lesson.items.map(item=>({...item,lessonId:lesson.id})));
