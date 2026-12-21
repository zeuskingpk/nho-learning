import {applies,distance,monday,shift,vietnamDate,type dailyLog} from './daily'
import type {Goal,Entry,Backup} from './schema'
import type {Attempt} from './testsEngine'
import {progress} from './practice'

export type Period='week'|'month'|'term'|'year'
export function interval(period:Period,anchor:string){
 const month=Number(anchor.slice(5,7))
 const year=Number(anchor.slice(0,4))
 let start=monday(anchor),end=shift(start,6)
 if(period!=='week'){
  const m=period==='year'?0:period==='term'?(month<=6?0:6):month-1
  start=new Date(Date.UTC(year,m,1)).toISOString().slice(0,10)
  end=new Date(Date.UTC(year,m+(period==='year'?12:period==='term'?6:1),0)).toISOString().slice(0,10)
 }
 const dates=Array.from({length:distance(start,end)+1},(_,i)=>shift(start,i))
 return {start,end,dates}
}
export type Range=ReturnType<typeof interval>
type Log=ReturnType<typeof dailyLog>
export function charts(goals:Goal[],log:Log,range:Range,today:string,first:string){
 const sets=new Map<string,Goal[]>()
 for(const g of goals){
  const versions=sets.get(g.id)??[]
  versions.push(g)
  sets.set(g.id,versions)
 }
 return Array.from(sets.values()).flatMap(versions=>{
  const periods=new Map<string,boolean>()
  let last:Goal|undefined
  const cells=range.dates.map(day=>{
   const g=versions.find(v=>applies(v,day))
   if(g&&day<=today)last=g
   if(!g||day>today||day<first||g.source==='toeic'&&(!log.toeicFrom||day<log.toeicFrom))return {day,ratio:-1,detail:day>today?'Chưa tới':'Chưa áp dụng'}
   const {count,target,done}=log.value(g,day)
   if(!target)return {day,ratio:-1,detail:'Không có thẻ đến hạn'}
   periods.set(g.period==='week'?'w'+monday(day):day,done)
   return {day,ratio:Math.min(1,count/target),detail:count+' / '+target+' '+g.unit+(g.period==='week'?' trong tuần':'')}
  })
  if(!last)return []
  const completed=[...periods.values()].filter(Boolean).length
  return [{goal:last as Goal,cells,completed,total:periods.size,percent:periods.size?Math.round(100*completed/periods.size):null}]
 })
}
export function partStats(attempts:Attempt[]){
 const parts=Array.from({length:7},(_,i)=>({part:i+1,total:0,correct:0,answered:0,ms:0}))
 for(const a of attempts){
  if(!a.finished||a.mode==='repair')continue
  a.questions.forEach((q,i)=>{
   const part=parts[q.part-1]
   part.total++
   if(a.choices[i]===q.answer)part.correct++
   if(a.choices[i]){part.answered++;part.ms+=a.times[i]}
  })
 }
 return parts.map(p=>({...p,accuracy:p.total?Math.round(p.correct*100/p.total):null,seconds:p.answered?Math.round(p.ms/100/p.answered)/10:null}))
}
export function history(attempts:Attempt[],range:Range){
 return attempts.filter(a=>{
  const d=vietnamDate(new Date(a.finished||a.started))
  return d>=range.start&&d<=range.end
 }).sort((a,b)=>(b.finished||b.started)-(a.finished||a.started))
}
export function mastered(events:Backup['events'],entries:Entry[],end:string){
 const states=progress(events.filter(e=>e.study&&vietnamDate(new Date(e.at))<=end),end)
 return entries.filter(e=>{
  if(e.kind!=='items')return false
  const state=states.get('items:'+e.data.id)
  return state&&state.level>=4&&(state.schedule?.repetitions??0)>=3
 }).length
}
