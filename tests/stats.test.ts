import {expect,it} from 'vitest'
import {charts,history,interval,mastered,partStats} from '../src/stats'
import {dailyLog,defaults,updatePlan} from '../src/daily'
import {type Backup,type Entry,type Goal} from '../src/schema'
import {readFileSync} from 'node:fs'
import {papers,replay} from '../src/testsEngine'

const d='2027-01-06'
const week=interval('week',d)
const goal:Goal={...defaults.goals[0],id:'m',source:'manual',target:2}
const manual=(day:string,amount:number)=>({id:day,itemId:'m',at:day+'T10:00:00Z',amount,action:'manual'})
it('Tuần giao năm, tháng nhuận và nửa năm',()=>{
 expect(interval('week','2027-01-01').start).toBe('2026-12-28')
 expect(interval('month','2028-02-01').dates).toHaveLength(29)
 expect(interval('term','2028-06-30').dates).toHaveLength(182)
 expect(interval('term','2028-07-01').end).toBe('2028-12-31')
})
it('Loại ngày trước khi có dữ liệu, ngày tương lai và ngày không có thẻ đến hạn',()=>{
 const log=dailyLog([manual('2027-01-05',2),manual(d,1)],new Set())
 const [m,due]=charts([goal,defaults.goals[1]],log,week,d,'2027-01-05')
 expect(m.percent).toBe(50)
 expect(m.cells.map(c=>c.ratio)).toEqual([-1,1,.5,-1,-1,-1,-1])
 expect(due.percent).toBeNull()
})
it('Mục tiêu tuần dùng kết quả cuối tuần, không đếm trùng ngày',()=>{
 const log=dailyLog([manual('2027-01-04',1),manual(d,1)],new Set())
 const [m]=charts([{...goal,period:'week'}],log,week,d,week.start)
 expect(m).toMatchObject({total:1,completed:1,percent:100})
})
it('Đổi chỉ tiêu theo ngày vẫn giữ kết quả cũ',()=>{
 const log=dailyLog([manual('2027-01-05',2),manual(d,2)],new Set())
 const plan=updatePlan({...defaults,goals:[goal]},{...goal,target:4},d)
 expect(charts(plan.goals,log,week,d,'2027-01-05')[0].percent).toBe(50)
})
it('Chỉ tính từ hoàn tất L3, đủ ba lần đúng theo lịch tính đến cuối kỳ',()=>{
 const vocab=JSON.parse(readFileSync('samples/vocab.json','utf8')).items[0]
 const entries:Entry[]=[{kind:'items',data:vocab}]
 const events:Backup['events']=['01','02','08'].map((s,i)=>({id:s,at:'2027-01-'+s+'T00:00:00Z',action:'review',itemId:'items:'+vocab.id,study:{stage:i?-1:3,quality:4,subject:'Từ vựng',repair:false}}))
 expect(mastered(events,entries,d)).toBe(0)
 expect(mastered(events,entries,'2027-01-08')).toBe(1)
})
it('Bài nộp theo múi giờ VN, bỏ trống tính sai, không tính bài dở và sửa lỗi',()=>{
 const paper=papers(JSON.parse(readFileSync('samples/toeic.json','utf8')).questions)[0]
 const events:Backup['events']=[
  {id:'1',itemId:'a',at:'2027-01-03T16:59:58Z',action:'paper',test:{...paper,type:'start',mode:'practice',seconds:0}},
  {id:'2',itemId:'a',at:'2027-01-03T17:00:01Z',action:'toeic',test:{type:'pick',index:0,choice:'A'}},
  {id:'3',itemId:'a',at:'2027-01-03T17:00:02Z',action:'paper',test:{type:'finish'}}
 ]
 const [a]=replay(events).attempts
 expect(history([a],week)).toHaveLength(1)
 const parts=partStats([a,{...a,mode:'repair'},{...a,finished:0}])
 expect(parts[4]).toMatchObject({correct:1,total:5,accuracy:20,seconds:3})
 expect(parts[3].accuracy).toBeNull()
 expect(parts[3].seconds).toBeNull()
})
