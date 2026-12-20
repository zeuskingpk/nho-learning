import {expect,it} from 'vitest'
import {applies,dailyLog,defaults,elapsed,monday,segments,shift,streak,updatePlan,vietnamDate} from '../src/daily'
import type {Backup,Goal} from '../src/schema'

const today='2027-02-01'
const timer={id:'t',subject:'Toán',started:Date.parse('2027-01-31T16:59:00Z'),elapsed:0,duration:120000}
const focus=defaults.goals[3]
it('Đổi ngày đúng lúc 0 giờ Việt Nam',()=>{
 expect(vietnamDate(new Date('2027-01-31T16:59:59Z'))).toBe('2027-01-31')
 expect(vietnamDate(new Date('2027-01-31T17:00:00Z'))).toBe(today)
 expect(shift('2028-02-28',1)).toBe('2028-02-29')
})
it('Chuỗi ngày giữ hôm qua nếu hôm nay đang học, ngắt khi bỏ một ngày',()=>{
 const days=new Set(['2026-12-28','2026-12-30','2026-12-31','2027-01-01'])
 const check=(d:string)=>days.has(d)
 expect(streak('day','2027-01-01',check)).toBe(3)
 expect(streak('day','2027-01-02',check)).toBe(3)
 expect(streak('day','2027-01-03',check)).toBe(0)
})
it('Tuần bắt đầu thứ Hai và tính liên tục qua năm',()=>{
 expect(monday('2027-01-03')).toBe('2026-12-28')
 expect(streak('week','2027-01-08',d=>['2027-01-04','2026-12-28'].includes(d))).toBe(2)
})
it('Đếm ngược giới hạn thời gian, tách phút qua nửa đêm theo môn',()=>{
 const now=timer.started+300000
 expect(elapsed(timer,now)).toBe(120000)
 const rows=segments(timer,now)
 expect(rows.map(r=>r.amount)).toEqual([60000,60000])
 const log=dailyLog(rows,new Set())
 expect(log.value({...focus,subject:'Toán'},today).count).toBe(1)
 expect(log.value({...focus,subject:'SQL'},today).count).toBe(0)
 expect(log.active.size).toBe(2)
})
it('Tạm dừng không tính phút, bấm giờ không bị cắt',()=>{
 expect(elapsed({...timer,started:null,elapsed:52000},timer.started+300000)).toBe(52000)
 expect(elapsed({...timer,duration:0},timer.started+300000)).toBe(300000)
})
it('Tổng hợp đúng từng ngày trong tuần và cộng phần lẻ phút',()=>{
 const rows=[0,30000,86400000].map((v,i)=>({id:String(i),action:'focus',itemId:'a',at:new Date(Date.parse(today)+v).toISOString(),amount:i===2?60000:30000}))
 const log=dailyLog(rows,new Set())
 const goal:Goal={...focus,period:'week',target:2}
 expect(log.value(goal,today).count).toBe(1)
 expect(log.value(goal,'2027-02-02').done).toBe(true)
 expect(log.value(goal,'2027-02-08').count).toBe(0)
})
it('L3 tính một lần, ôn lặp lại không nhân số thẻ đến hạn',()=>{
 const events:Backup['events']=[3,-1,-1].map((stage,i)=>({id:String(i),action:'review',itemId:'items:a',at:new Date(Date.parse(today)+(i?86400000:0)+i).toISOString(),study:{stage,quality:4,repair:false,subject:'Từ vựng'}}))
 const log=dailyLog(events,new Set(['items:a']))
 expect(log.value(defaults.goals[0],today).count).toBe(1)
 expect(log.value(defaults.goals[1],today).target).toBe(0)
 expect(log.value(defaults.goals[1],'2027-02-02')).toEqual({count:1,target:1,done:true})
 expect(log.value({...focus,source:'reviews'},'2027-02-02').count).toBe(1)
})
it('Giữ chỉ tiêu cũ khi sửa hoặc gỡ mục tiêu',()=>{
 const plan=updatePlan(defaults,{...focus,target:60},today)
 const lookup=(date:string)=>plan.goals.find(g=>g.id===focus.id&&applies(g,date))
 expect(lookup('2027-01-31')?.target).toBe(25)
 expect(lookup(today)?.target).toBe(60)
 expect(updatePlan(plan,focus,today,true).goals.some(g=>g.id===focus.id&&applies(g,today))).toBe(false)
})
