import type {Backup,Goal,Plan,Timer} from './schema'
import {sm2,type Schedule} from './scheduler'
const zone=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})
export const vietnamDate=(d:Date)=>zone.format(d)
export const shift=(date:string,n:number)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10)
export const monday=(date:string)=>shift(date,-((new Date(date).getUTCDay()+6)%7))
export const distance=(from:string,to:string)=>Math.round((Date.parse(to)-Date.parse(from))/86400000)
export const defaults:Plan={score:null,target:null,exam:'',goals:[
 {id:'words',name:'Từ mới',unit:'từ',target:10,source:'words',period:'day',color:'orange',subject:''},
 {id:'due',name:'Ôn thẻ đến hạn',unit:'thẻ',target:1,source:'due',period:'day',color:'green',subject:''},
 {id:'toeic',name:'Câu TOEIC',unit:'câu',target:20,source:'toeic',period:'day',color:'blue',subject:''},
 {id:'focus',name:'Phút tập trung',unit:'phút',target:25,source:'focus',period:'day',color:'purple',subject:''}
]}
export function elapsed(t:Timer,now:number){
 const value=t.elapsed+(t.started===null?0:Math.max(0,now-t.started))
 return t.duration?Math.min(value,t.duration):value
}
export function segments(t:Timer,now:number){
 const rows:Backup['events']=[]
 if(t.started===null)return rows
 let cursor=t.started
 const end=cursor+elapsed(t,now)-t.elapsed
 while(cursor<end){
  const next=Math.min(end,Date.parse(vietnamDate(new Date(cursor))+'T00:00:00+07:00')+86400000)
  rows.push({id:t.id+':'+cursor,action:'focus',at:new Date(cursor).toISOString(),itemId:t.id,subject:t.subject,amount:next-cursor})
  cursor=next
 }
 return rows
}
export function streak(period:string,day:string,completed:(date:string)=>boolean){
 const step=period==='week'?7:1
 let date=step===7?monday(day):day
 if(!completed(date))date=shift(date,-step)
 let n=0
 while(completed(date)){n++;date=shift(date,-step)}
 return n
}
type Row={day:string,source:string,subject:string,id:string,amount:number}
export function dailyLog(events:Backup['events'],available:Set<string>){
 const rows:Row[]=[]
 const studied=new Set<string>(),active=new Set<string>(),seen=new Set<string>()
 const scheduled=new Map<string,Schedule>()
 const spans:{from:string,to?:string}[]=[]
 const open=new Map<string,{from:string,to?:string}>()
 const sorted=events.slice().sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
 const firstTest=sorted.find(e=>e.test?.type==='start'||e.action==='toeic')
 const toeicFrom=firstTest?vietnamDate(new Date(firstTest.at)):undefined
 for(const e of sorted){
  const day=vietnamDate(new Date(e.at)),id=e.itemId,s=e.study
  const add=(source:string,amount=1)=>rows.push({day,source,subject:s?.subject??e.subject??'',id,amount})
  if(s){
   studied.add(day)
   active.add(day)
   if(s.stage===3&&s.quality>=3&&!seen.has(id)){seen.add(id);add('words')}
   if(s.stage===0)continue
   add('reviews')
   const last=scheduled.get(id)
   if(s.quality<3||s.stage===3||s.stage===-1&&(!last||last.due<=day)){
    const prev=open.get(id)
    if(prev){
     prev.to=day
     if(prev.from<=day)add('due')
    }
    const next=sm2.next(last,s.quality,day)
    scheduled.set(id,next)
    const span={from:next.due}
    open.set(id,span)
    spans.push(span)
   }
  }else if(['focus','manual','toeic'].includes(e.action)){
   add(e.action,e.amount??1)
   if(e.action==='toeic')studied.add(day)
   if(e.action!=='focus'||(e.amount??0)>=60000)active.add(day)
  }
 }
 for(const [id,s] of open)if(!available.has(id))s.to=shift(s.from,-1)
 const focus=new Map<string,number>()
 const byDate=new Map<string,Row[]>()
 for(const r of rows){
  const group=byDate.get(r.day)??[]
  group.push(r)
  byDate.set(r.day,group)
 }
 for(const r of rows)if(r.source==='focus')focus.set(r.day,(focus.get(r.day)??0)+r.amount)
 for(const [day,ms] of focus)if(ms>=60000){active.add(day);studied.add(day)}
 function value(g:Goal,date:string){
  const weekStart=monday(date)
  const since=g.trackingFrom??g.from
  const start=g.period==='week'?(since&&since>weekStart?since:weekStart):date
  const end=date
  const target=g.source==='due'?spans.filter(s=>s.from<=date&&(!s.to||s.to>=date)).length:g.target
  const periodRows=g.period==='day'?byDate.get(date)??[]:Array.from({length:Math.max(0,distance(start,end)+1)},(_,i)=>byDate.get(shift(start,i))??[]).flat()
  const relevant=periodRows.filter(r=>r.source===g.source&&
   (!g.until||r.day<g.until)&&
   (g.source!=='manual'||r.id===g.id)&&(!g.subject||r.subject===g.subject))
  const sum=relevant.reduce((n,r)=>n+r.amount,0)
  const count=g.source==='reviews'?new Set(relevant.map(r=>r.id)).size:g.source==='focus'?Math.floor(sum/60000):sum
  return {count,target,done:target>0&&count>=target}
 }
 return {value,active,studied,toeicFrom}
}
export const applies=(g:Goal,d:string)=>(!g.from||g.from<=d)&&(!g.until||g.until>d)
export function updatePlan(plan:Plan,goal:Goal,today:string,remove=false):Plan{
 const goals=plan.goals.slice()
 const i=goals.findIndex(g=>g.id===goal.id&&applies(g,today))
 if(i<0)goals.push({...goal,from:today})
 else{
  const previous=goals[i]
  if(previous.from===today)goals.splice(i,1)
  else goals[i]={...previous,until:today}
  const same=previous.source===goal.source&&previous.subject===goal.subject&&previous.period===goal.period
  if(!remove)goals.splice(i,0,{...goal,from:today,trackingFrom:same?(previous.trackingFrom??previous.from??monday(today)):today})
 }
 return {...plan,goals}
}
