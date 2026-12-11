import json, re, random
from pathlib import Path

source=Path(__file__).with_name('grammar-focus.txt')
root=Path('dist/data/english')
curriculum=json.loads((root/'curriculum.json').read_text(encoding='utf-8'))
plan={row['id']:row for row in curriculum['grammar']}
rng=random.Random(71)
parts=['Chọn câu đúng','Điền phần còn thiếu','Sửa lỗi trong câu','Sắp xếp từ','Viết lại theo ngữ cảnh']
words=lambda text: text.split()
cue_vi={
    'on the surface':'ở trên bề mặt','inside it':'ở bên trong','meeting point':'điểm hẹn','offer':'lời mời',
    'command':'câu mệnh lệnh','activity':'chỉ hoạt động','use an ordinal':'dùng số thứ tự',
    'two actions in progress':'hai việc đang diễn ra','arranged':'đã hẹn giờ','decision now':'quyết định ngay lúc nói','intention':'ý định đã có',
    'entry is forbidden':'cấm vào','bringing it is optional':'mang hay không đều được','no obligation':'không bắt buộc',
    'up to now':'tính đến hiện tại','ask if it has arrived by now':'hỏi xem đã đến hay chưa',
    'going to bed is the result':'đi ngủ là kết quả','give the reason after the action':'nêu lý do sau hành động','contrast':'hai ý đối lập',
    'use slowly':'dùng slowly','still works here':'hiện vẫn làm ở đây','emphasize the ongoing activity':'nhấn mạnh quá trình đang diễn ra',
    'number completed':'nêu số lượng đã hoàn thành','focus on the ongoing process':'nhấn mạnh quá trình',
    'show the action in progress':'diễn tả việc đang diễn ra','one completed event':'một sự kiện đã xảy ra',
    'two completed actions':'hai hành động đã hoàn tất','general fact':'quy luật chung','real possibility':'khả năng có thật',
    'hypothetical':'giả định','I do not know it':'hiện tôi chưa biết','regular behaviour':'hoạt động thông thường',
    'she cannot swim':'hiện cô ấy chưa biết bơi','imaginary':'tình huống giả định','someone cleans it':'có người dọn căn phòng',
    'retell a past situation':'kể lại tình huống đã qua','use backshift':'lùi thì','include a subject':'thêm chủ ngữ',
    'she quit smoking':'cô ấy bỏ thuốc','we paused the journey to buy it':'dừng chuyến đi để mua cà phê',
    'a future reminder':'nhắc việc cần làm','memory of the past':'nhớ lại việc đã làm',
    'use -ing for the suggested experiment':'dùng -ing khi đề xuất thử cách này','neutral confirmation':'hỏi để xác nhận',
    'use be in the tag':'dùng be trong phần đuôi','present result':'kết quả ở hiện tại','regret about the past':'tiếc nuối trong quá khứ',
    'past regret':'tiếc nuối trong quá khứ','use past form':'dùng dạng quá khứ','past cause':'nguyên nhân trong quá khứ',
    'tickets are the object of selling':'vé là thứ được bán','use a that-clause':'dùng mệnh đề that',
    'use past perfect for the earlier action':'dùng quá khứ hoàn thành cho việc xảy ra trước','use if':'dùng if',
    'action in progress':'việc đang diễn ra','passive':'dùng dạng bị động','reduce an active relative clause':'rút gọn mệnh đề quan hệ chủ động',
    'make I the subject':'đặt I làm chủ ngữ','cars were parked':'các xe đã được đỗ',
    'use a that-cleft':'dùng câu nhấn mạnh với that','use in for the variable':'dùng in trước biến thay đổi',
    'formal singular agreement':'hòa hợp số ít theo văn phong trang trọng','use mandative subjunctive':'dùng giả định cách',
    'request her presence using the subjunctive':'yêu cầu cô ấy có mặt, dùng giả định cách',
}
def split_diff(bad,good):
    before,after=words(bad),words(good)
    left=0
    while left<min(len(before),len(after)) and before[left]==after[left]:left+=1
    right=0
    while right<min(len(before),len(after))-left and before[-right-1]==after[-right-1]:right+=1
    end=len(after)-right
    if left==end:
        if left:left-=1
        else:end+=1
    return ' '.join(after[:left]+['___']+after[end:]),' '.join(after[left:end])

def build(id,block):
    lines=block.splitlines()
    rule=lines[0]
    examples=[]
    for line in lines[1:]:
        if not line.strip():continue
        source,answer=line.split('|')
        match=re.search(r' \(([^()]*)\)$',source)
        cue=cue_vi.get(match[1],match[1]) if match else ''
        wrong=source[:match.start()] if match else source
        gap,blank=split_diff(wrong,answer)
        assert blank and wrong!=answer and gap!=answer,(id,line)
        examples.append((wrong,answer,cue,gap,blank))
    assert len(examples)==10 and len({item[1] for item in examples})==10,id
    questions=[[] for _ in parts]
    positions=[0]*5+[1]*5
    rng.shuffle(positions)
    for i,(bad,good,cue,gap,blank) in enumerate(examples,1):
        context=f' ({cue})' if cue else ''
        tokens=words(good)
        rng.shuffle(tokens)
        if tokens==words(good):tokens=tokens[1:]+tokens[:1]
        pick=positions[i-1]
        options=[bad,good] if pick else [good,bad]
        punct=re.sub(r'[^a-z0-9 ]','',bad.lower())==re.sub(r'[^a-z0-9 ]','',good.lower())
        for part,item in enumerate([
            dict(kind='choice',prompt=f'Chọn câu phù hợp với quy tắc.{context}',options=options,answer=pick),
            dict(kind='fill',prompt=gap+context,answers=[blank],punctuation=punct),
            dict(kind='correction',prompt=f'Sửa phần tương ứng với chỗ trống. Câu gốc: {bad} · Mẫu cần hoàn thành: {gap}{context}',answers=[blank],punctuation=punct),
            dict(kind='order',prompt='Xếp các từ thành câu.'+context,tokens=tokens,answers=[good],punctuation=punct),
            dict(kind='rewrite',prompt=f'Viết lại cả câu. Thay phần sai bằng dạng thích hợp với ngữ cảnh: {bad}{context}',answers=[good],punctuation=punct)
        ]):
            questions[part].append(dict(id=f'{id}-p{part+1}-{i:02}',**item))
    return dict(id=id,title=plan[id]['title'],explanationVi=rule,reviewed=False,
        formula=[[f'Mẫu {i+1}',row[3],row[1]] for i,row in enumerate(examples[:5])],
        commonErrorsVi=[f'{row[0]} → {row[1]}' for row in examples[:5]],
        cloze=[[gap,blank] for _,_,_,gap,blank in examples[:5]],
        parts=[dict(id=f'p{i+1}',title=label,questions=items) for i,(label,items) in enumerate(zip(parts,questions))])

blocks=re.split(r'^@([a-c][12]-g\d+)\n',source.read_text(encoding='utf-8'),flags=re.M)
lessons={id:build(id,content) for id,content in zip(blocks[1::2],blocks[2::2])}
assert set(lessons)==set(plan),(set(lessons)-set(plan),set(plan)-set(lessons))
(root/'grammar-course.json').write_text(json.dumps(dict(version=1,lessons=lessons),ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
