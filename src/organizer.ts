import {z} from 'zod'
import {shift} from './daily'
import type {Slot} from './schema'

export const tones={blue:'Xanh dương',green:'Xanh lá',rose:'Hồng',gold:'Vàng',purple:'Tím',orange:'Cam'}
export const itemModel=z.strictObject({
 id:z.uuid(),kind:z.enum(['task','note']),day:z.iso.date(),
 time:z.union([z.literal(''),z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)]),
 title:z.string().trim().min(1).max(120),body:z.string().max(5000),tag:z.string().trim().max(40),
 color:z.enum(['blue','green','rose','gold','purple','orange']),flag:z.boolean(),done:z.boolean(),
 checks:z.array(z.strictObject({text:z.string().trim().min(1).max(200),done:z.boolean()})).max(40)
})
export type Item=z.infer<typeof itemModel>
export const organizerModel=z.array(itemModel).refine(rows=>new Set(rows.map(x=>x.id)).size===rows.length)
export const mins=(time:string)=>Number(time.slice(0,2))*60+Number(time.slice(3))
export const clock=(n:number)=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export function blocks(day:string,slots:Slot[],tasks:Item[]){
 const meetings=slots.flatMap(s=>{
  if(s.day!==day&&s.day!==shift(day,-1))return []
  const start=mins(s.time)-(s.day===day?0:1440),end=Math.min(1440,start+s.minutes)
  if(end<=0)return []
  return [{start:Math.max(0,start),end,slot:s,task:undefined,title:s.subject}]
 })
 const entries=tasks.filter(t=>t.kind==='task'&&t.day===day&&t.time).map(task=>({
  start:mins(task.time),end:Math.min(1440,mins(task.time)+1),task,slot:undefined,title:task.title
 }))
 const list=[...meetings,...entries].sort((a,b)=>a.start-b.start||b.end-a.end)
 let lanes:number[]=[],until=0,group={width:1}
 return list.map(entry=>{
  if(entry.start>=until){lanes=[];group={width:1}}
  const stop=Math.max(entry.start+42,entry.end)
  until=Math.max(until,stop)
  const free=lanes.findIndex(v=>v<=entry.start),lane=free<0?lanes.length:free
  lanes[lane]=stop
  group.width=lanes.length
  return {...entry,lane,group,stop}
 })
}
export const searchKey=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d')
