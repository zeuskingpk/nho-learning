import {it,expect,vi,afterEach} from 'vitest'
import {readFileSync} from 'node:fs'
import {type Question,type Backup,testAction} from '../src/schema'
import {checkBackup,preview} from '../src/import'
import {combine,github} from '../src/sync'
import {fullPapers,quotas,papers,replay,estimate,splitAt,expired} from '../src/testsEngine'
const sample=JSON.parse(readFileSync('samples/toeic-more.json','utf8'))
const questions:Question[]=sample.questions
const large=quotas.flatMap((n,i)=>Array.from({length:n},(_,j)=>({...questions[0],part:i+1,id:i+'-'+j})))
const [paper]=fullPapers(large)
const at='2027-02-01T00:00:00.000Z'
const start=testAction.parse({...paper,type:'start',mode:'exam',seconds:7200})
const event={test:start,at,id:'e1',action:'paper',itemId:'run'}
const local:Backup={schema:'nho.backup.v1',theme:'auto',at,entries:[],decks:[],events:[event]}
it('kiểm tra bộ mẫu mới và liên kết đoạn văn',()=>{
 const p=preview(sample,'',[])
 expect(p.errors).toEqual([])
 expect(p.fresh).toHaveLength(12)
 expect(papers(questions,false,7)[0].questions[0].part).toBe(7)
})
it('không sinh đề nếu thiếu câu, ghép đúng 200 câu theo thứ tự',()=>{
 expect(fullPapers(large.slice(1))).toHaveLength(0)
 expect(quotas.map((_,i)=>paper.questions.filter(q=>q.part===i+1).length)).toEqual(quotas)
 expect(testAction.safeParse({type:'move',index:200}).success).toBe(false)
})
it('giữ lượt nghe qua bản sao và chuyển phần sau 45 phút',()=>{
 const saved=checkBackup({...local,events:[event,{...event,id:'e2',at:'2027-02-01T00:01:00.000Z',test:{type:'listen',index:0}},{...event,id:'e3',at:'2027-02-01T00:45:01.000Z',test:{type:'move',index:100}}]})
 const [a]=replay(saved.events).attempts
 expect(a.played).toEqual(['nho-demo-1.wav'])
 expect(a.current).toBe(100)
 expect(a.times[0]).toBe(2700000)
 expect(expired(a,splitAt(a)+4500000)).toBe(true)
 expect(expired(a,splitAt(a)+4499999)).toBe(false)
})
it('điểm ước lượng từ 10 đến 990',()=>{
 const [a]=replay([event]).attempts
 expect(estimate(a).total).toBe(10)
 a.choices=a.questions.map(q=>q.answer)
 expect(estimate(a)).toEqual({listening:495,reading:495,total:990})
})
it('gộp lịch và lịch sử theo ID, giữ bản ưu tiên',()=>{
 const slot={id:'lesson',subject:'Toán',minutes:45,day:'2027-02-01',time:'17:00'}
 const merged=combine({...local,slots:[slot]},{...local,slots:[{...slot,minutes:30}]},true)
 expect(merged.events.length).toBe(1)
 expect(merged.slots?.[0].minutes).toBe(30)
 expect(()=>combine(local,{...local,events:[{...event,itemId:'other'}]},true)).toThrow(/xung đột|trùng ID/)
})
afterEach(()=>vi.unstubAllGlobals())
it('chặn kho công khai trước khi gửi học liệu',async()=>{
 const fetch=vi.fn().mockResolvedValue(Response.json({private:false}))
 vi.stubGlobal('fetch',fetch)
 await expect(github('an/nho','mock').write(local,'')).rejects.toThrow(/riêng tư/)
 expect(fetch).toHaveBeenCalledTimes(1)
 expect(fetch.mock.calls[0][1].method).toBe('GET')
})
it('kiểm tra lại quyền và gửi đúng phiên bản SHA với tiếng Việt',async()=>{
 const repo={private:true,visibility:'private'}
 const fetch=vi.fn().mockResolvedValueOnce(Response.json(repo)).mockResolvedValueOnce(Response.json({} as object))
 vi.stubGlobal('fetch',fetch)
 await github('an/nho','mock').write(local,'abc')
 const body=JSON.parse(fetch.mock.calls[1][1].body)
 expect(body.sha).toBe('abc')
 expect(JSON.parse(Buffer.from(body.content,'base64').toString('utf8')).events[0].test.title).toBe(paper.title)
})
