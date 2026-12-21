import {expect,it} from 'vitest'
import {blocks,clock,organizerModel,searchKey,type Item} from '../src/organizer'
import {charts,interval} from '../src/stats'
import {dailyLog,defaults} from '../src/daily'

const day='2024-02-29'
const task:Item={id:'e5eef555-c8a2-4b15-9d55-1bcc3ec17fa0',kind:'task',title:'Đọc',time:'10:15',day,color:'green',body:'',tag:'',done:false,checks:[],flag:false}
const slot={id:'session',day,time:'10:00',minutes:75,subject:'Part 7'}
it('keeps personal data separate and rejects invalid or duplicate entries',()=>{
 expect(organizerModel.parse([task])).toEqual([task])
 expect(organizerModel.safeParse([task,task]).success).toBe(false)
 expect(organizerModel.safeParse([{...task,time:'24:01'}]).success).toBe(false)
 expect(organizerModel.safeParse([{...task,day:'2024-02-30'}]).success).toBe(false)
 expect(searchKey('Đọc HIỂU')).toBe('doc hieu')
})
it('separates overlapping tasks from meetings and excludes untimed items',()=>{
 const list=blocks(day,[slot],[task,{...task,time:''},{...task,kind:'note'}])
 expect(list.map(b=>b.lane)).toEqual([0,1])
 expect(list.map(b=>b.group.width)).toEqual([2,2])
 expect(clock(list[0].end)).toBe('11:15')
})
it('splits midnight meetings into the correct two dates',()=>{
 const late={...slot,time:'23:50',minutes:25}
 expect(blocks(day,[late],[])[0].end).toBe(1440)
 expect(blocks('2024-03-01',[late],[])[0]).toMatchObject({start:0,end:15})
 expect(blocks('2024-03-02',[late],[])).toHaveLength(0)
})
it('counts leap day and excludes dates before tracking and after today',()=>{
 const range=interval('year',day)
 expect(range.dates).toHaveLength(366)
 expect(interval('year','2025-05-01').dates).toHaveLength(365)
 const log=dailyLog([{action:'manual',id:'sample',itemId:'goal',at:day+'T09:00:00.000Z',amount:2}],new Set())
 const goal={...defaults.goals[0],source:'manual' as const,target:2,id:'goal'}
 const [chart]=charts([goal],log,range,day,'2024-02-28')
 expect(chart).toMatchObject({total:2,completed:1,percent:50})
 expect(charts([{...goal,period:'week'}],log,range,day,'2024-02-28')[0].total).toBe(1)
})
