import {expect,it} from 'vitest'
import {distanceOrder,grade,progress} from '../src/practice'
import {sm2} from '../src/scheduler'
it('SM-2 chuyển ngày qua năm và giãn 1, 6, 15 ngày',()=>{
 const a=sm2.next(undefined,4,'2026-12-31')
 expect(a.due).toBe('2027-01-01')
 const b=sm2.next(a,4,a.due)
 expect(b.interval).toBe(6)
 expect(sm2.next(b,4,b.due).interval).toBe(15)
})
it('SM-2 đặt lại khi sai và giữ EF tối thiểu',()=>{
 let a=sm2.next(undefined,5,'2028-02-28')
 expect(a.due).toBe('2028-02-29')
 for(let i=0;i<10;i++)a=sm2.next(a,1,a.due)
 expect(a).toMatchObject({ease:1.3,interval:1,repetitions:0})
})
it('Xen ít nhất ba câu khi đủ nhóm',()=>{
 for(let n=0;n<30;n++){
  const data=Array.from({length:16},(_,i)=>({word:'w'+i%8,group:'g'+i%4}))
  const {result,relaxed}=distanceOrder(data)
  expect(relaxed).toBe(0)
  result.forEach((x,i)=>expect(result.slice(Math.max(i-3,0),i).every(y=>y.group!==x.group&&y.word!==x.word)).toBe(true))
 }
})
it('Không làm mất câu nếu thiếu nhóm',()=>{
 const {result,relaxed}=distanceOrder([{word:'a',group:'x'},{word:'b',group:'x'}])
 expect(result.length).toBe(2)
 expect(relaxed).toBe(1)
})
it('Tính cả từ vừa gặp',()=>{
 expect(distanceOrder([{word:'a',group:''},{word:'b',group:''}],[{word:'a',group:''}]).result[0].word).toBe('b')
})
it('Chấm biến thể Anh Mỹ trong câu',()=>{
 expect(grade('My FAVOURITE colour.','my favorite color')).toBe('correct')
 expect(grade('organise','organize')).toBe('correct')
 expect(grade('cancelled','canceled')).toBe('correct')
})
it('Lỗi gõ nhẹ không được tính đúng',()=>{
 for(const s of ['invoce','invoicce','invioce','invoixe'])expect(grade(s,'invoice')).toBe('typo')
 expect(grade('','invoice')).toBe('wrong')
 expect(grade('can','cat')).toBe('wrong')
})
it('Chỉ lượt sửa riêng mới gỡ từ khó, không tăng khoảng cách khi ôn sớm',()=>{
 const events=([1,4,4] as const).map((quality,i)=>({id:String(i),at:'2026-01-01T17:00:0'+i+'.000Z',action:'review',itemId:'a',study:{quality,stage:-1,repair:i===2,subject:'A'}}))
 expect(progress(events.slice(0,2),'2026-01-02').get('a')?.hard).toBe(true)
 expect(progress(events,'2026-01-02').get('a')).toMatchObject({hard:false,today:true,first:'2026-01-02',schedule:{interval:1}})
})
