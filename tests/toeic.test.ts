import {expect,it} from 'vitest'
import {readFileSync} from 'node:fs'
import {type TestAction,type Question,type Backup} from '../src/schema'
import {score,papers,replay,expired,cardFor} from '../src/testsEngine'
import {dailyLog,defaults} from '../src/daily'
const qs:Question[]=JSON.parse(readFileSync('samples/toeic.json','utf8')).questions
const start=(mode:'practice'|'exam'|'repair'):TestAction=>({...papers(qs)[0],type:'start',seconds:30,mode})
const row=(test:TestAction,sec:number,id='a',action='paper'):Backup['events'][number]=>({
 id:String(sec),itemId:id,action,test,at:new Date(Date.UTC(2027,0,1,0,0,sec)).toISOString()
})
const wrong:TestAction={type:'pick',index:0,choice:'B'}
const right:TestAction={type:'pick',index:0,choice:'A'}
it('Nhóm Part 5 riêng, không tự thêm câu khác',()=>{
 const list=Array.from({length:32},(_,i)=>({...qs[0],id:String(i),part:i?5:7}))
 expect(papers(list).map(p=>p.questions.length)).toEqual([30,1])
 expect(papers(list,true).map(p=>p.questions.length)).toEqual([10,10,10,1])
})
it('Luyện chốt đáp án đầu, ghi nhận lý do, giữ vị trí và cờ',()=>{
 const {attempts:[a],mistakes:[m]}=replay([row(start('practice'),0),row(wrong,1),row(right,2),row({type:'flag',index:0,value:true},3),row({type:'move',index:2},4),row({type:'reason',index:0,reason:'Đọc sót'},5)])
 expect(m.reason).toBe('Đọc sót')
 expect(a.current).toBe(2)
 expect(a.flags[0]).toBe(true)
 expect(a.choices[0]).toBe('B')
})
it('Thi chưa chấm trước khi nộp, đổi đáp án không cộng hai lần',()=>{
 const events=[row(start('exam'),0),row(wrong,1,'a','toeic'),row(right,2)]
 expect(replay(events).mistakes).toHaveLength(0)
 expect(dailyLog(events,new Set()).value(defaults.goals[2],'2027-01-01').count).toBe(1)
 const {attempts:[a],mistakes}=replay([...events,row({type:'finish'},9)])
 expect(score(a)).toEqual({answered:1,total:5,correct:1,percent:20})
 expect(mistakes.length).toBe(4)
})
it('Tự nộp đúng hạn, không nhận lựa chọn sau giờ',()=>{
 const [a]=replay([row(start('exam'),0)]).attempts
 expect(expired(a,a.end-1)).toBe(false)
 expect(expired(a,a.end)).toBe(true)
 const result=replay([row(start('exam'),0),row(right,31),row({type:'finish'},50)])
 expect(result.attempts[0].finished).toBe(a.end)
 expect(result.mistakes.filter(m=>m.reason==='Hết giờ')).toHaveLength(5)
})
it('Chỉ trả lời đúng trong lượt sửa mới gỡ lỗi',()=>{
 const events=[row(start('practice'),0),row(wrong,1),row(start('practice'),2,'b'),row(right,3,'b')]
 expect(replay(events).mistakes).toHaveLength(1)
 expect(replay([...events,row(start('repair'),4,'c'),row(right,5,'c')]).mistakes).toHaveLength(0)
})
it('Lưu từ theo ID ổn định, có câu ví dụ',()=>{
 const a=cardFor('Report',qs[0],[])
 expect(a.id).toBe(cardFor('report',qs[0],[]).id)
 expect(a.back).toContain('on Monday')
})
