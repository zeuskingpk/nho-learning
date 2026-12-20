import {shift,vietnamDate} from './daily'
import {type Backup,type TestAction,type Question,type Entry,testAction} from './schema'
import {db} from './db'

type Start=Extract<TestAction,{type:'start'}>
export type Paper=Pick<Start,'questions'|'testId'|'title'>
export type Choice=Question['answer']
type Event=Backup['events'][number]
export type Attempt=Start&{id:string,started:number,end:number,finished:number,current:number,
 choices:(Choice|null)[],flags:boolean[],times:number[],last:number,played:string[]}
export type Mistake={question:Question,attempt:string,index:number,reason:string,choice:Choice|null}
export const letters:Choice[]=['A','B','C','D']
export const quotas=[6,25,39,30,30,16,54]
export const audioKey=(q:Question)=>q.audio_file||q.passage_id||q.id
export const fullExam=(a:Attempt)=>a.mode==='exam'&&a.testId.startsWith('full')&&a.questions.length===200
export const splitAt=(a:Attempt)=>a.started+45*60000
export function fullPapers(questions:Question[]):Paper[]{
 const groups=quotas.map((_,i)=>questions.filter(q=>q.part===i+1))
 const count=Math.min(...groups.map((g,i)=>Math.floor(g.length/quotas[i])))
 return Array.from({length:count},(_,n)=>{
  const batch=groups.flatMap((g,i)=>g.slice(n*quotas[i],(n+1)*quotas[i]))
  return {title:'Đề đầy đủ '+(n+1),testId:'full'+JSON.stringify(batch.map(q=>q.id)),questions:batch}
 })
}
export function estimate(a:Attempt){
 const section=(listening:boolean)=>{
  const items=a.questions.map((q,i)=>({q,i})).filter(({q})=>(q.part<=4)===listening)
  return items.length?5+5*Math.round(98*items.filter(({q,i})=>a.choices[i]===q.answer).length/items.length):0
 }
 const listening=section(true),reading=section(false)
 return {listening,reading,total:listening+reading}
}
export function papers(questions:Question[],mini=false,part=5){
 const list=questions.filter(q=>q.part===part)
 const size=mini?10:quotas[part-1]
 const result:Paper[]=[]
 for(let i=0;i<list.length;i+=size){
  const batch=list.slice(i,i+size)
  const title=(mini?'Mini test':'Part '+part+' · Bài')+' '+String(result.length+1).padStart(2,'0')
  result.push({testId:(mini?'mini':'p'+part)+JSON.stringify(batch.map(q=>q.id)),title,questions:batch})
 }
 return result
}
export function score(a:Attempt){
 const answered=a.choices.filter(Boolean).length
 const correct=a.questions.filter((q,i)=>q.answer===a.choices[i]).length
 return {answered,correct,total:a.questions.length,percent:Math.round(100*correct/a.questions.length)}
}
export const expired=(a:Attempt,now:number)=>!!a.end&&!a.finished&&now>=a.end
export type ScheduledError={question:Question,origin:string,due:string,step:number}
const intervals=[1,3,7,14]
export function replay(events:Event[]){
 const scheduled=new Map<string,ScheduledError>()
 const attempts=new Map<string,Attempt>()
 const mistakes=new Map<string,Mistake>()
 const sorted=events.filter(e=>e.test).sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
 for(const e of sorted){
  const c=e.test!,id=e.itemId,at=Date.parse(e.at)
  if(c.type==='start'){
   const n=c.questions.length
   if(!attempts.has(id))attempts.set(id,{...c,id,started:at,end:c.mode==='exam'?at+c.seconds*1000:0,
    finished:0,current:0,choices:Array(n).fill(null),times:Array(n).fill(0),flags:Array(n).fill(false),last:at,played:[]})
   continue
  }
  const a=attempts.get(id)
  if(!a||'index' in c&&c.index>=a.questions.length)continue
  if(c.type==='reason'){
   const m=mistakes.get(a.questions[c.index].id)
   if(m?.attempt===id)m.reason=c.reason
   continue
  }
  if(a.finished||expired(a,at)&&c.type!=='finish')continue
  const time=a.end?Math.min(at,a.end):at
  if(fullExam(a)&&time>=splitAt(a)&&a.current<100){
   if(!a.choices[a.current])a.times[a.current]+=Math.max(0,splitAt(a)-a.last)
   a.current=100;a.last=splitAt(a)
  }
  if(!a.choices[a.current])a.times[a.current]+=Math.max(0,time-a.last)
  a.last=time
  function judge(run:Attempt,i:number){
   const q=run.questions[i],choice=run.choices[i]
   const day=vietnamDate(new Date(time))
   const prior=scheduled.get(q.id)
   if(choice===q.answer){
    if(run.mode==='repair'&&prior&&day>=prior.due){
     const step=prior.step+1
     if(step===intervals.length)scheduled.delete(q.id)
     else{
      const planned=shift(prior.origin,intervals[step])
      scheduled.set(q.id,{...prior,step,due:planned>day?planned:shift(day,1)})
     }
    }
    if(run.mode==='repair')mistakes.delete(q.id)
   }else{
    if(q.part>=5)scheduled.set(q.id,{question:q,origin:day,due:shift(day,1),step:0})
    const old=mistakes.get(q.id)
    mistakes.set(q.id,{question:q,attempt:id,index:i,choice,reason:run.end&&at>=run.end&&!choice?'Hết giờ':old?.reason??''})
   }
  }
  if(c.type==='listen')a.played.push(audioKey(a.questions[c.index]))
  if(c.type==='move')a.current=c.index
  if(c.type==='flag')a.flags[c.index]=c.value
  if(c.type==='pick'&&(a.mode==='exam'||!a.choices[c.index])){
   a.choices[c.index]=c.choice
   if(a.mode!=='exam')judge(a,c.index)
  }
  if(c.type==='finish'){
   a.finished=time
   a.questions.forEach((_,i)=>{
    if(a.mode==='exam'||(!a.choices[i]&&a.mode!=='repair'))judge(a,i)
   })
  }
 }
 return {scheduled:[...scheduled.values()].sort((a,b)=>a.due.localeCompare(b.due)),attempts:[...attempts.values()].sort((a,b)=>b.started-a.started),mistakes:[...mistakes.values()]}
}
export function command(id:string,action:TestAction){
 return db.transaction('rw',db.events,db.meta,async()=>{
  const events=await db.events.where('itemId').equals(id).toArray()
  const a=replay(events).attempts[0]
  const now=Date.now()
  let c=testAction.parse(action)
  if(c.type==='start'){
   if(a)return
   if(!await db.meta.get('since'))await db.meta.put({id:'since',value:new Date(now).toISOString()})
  }else{
   if(!a||a.finished&&c.type!=='reason')return
   if(expired(a,now))c={type:'finish'}
   if('index' in c&&(c.index>=a.questions.length||fullExam(a)&&(c.index<100)!==(now<splitAt(a))))return
   if(c.type==='listen'&&a.played.includes(audioKey(a.questions[c.index])))throw Error('Đã nghe')
   if(c.type==='pick'&&a.mode!=='exam'&&a.choices[c.index])return
  }
  const count=c.type==='pick'&&a&&!a.choices[c.index]
  const last=events.reduce((n,e)=>Math.max(n,Date.parse(e.at)),0)
  await db.events.add({id:crypto.randomUUID(),itemId:id,at:new Date(Math.max(now,last+1)).toISOString(),
   action:count?'toeic':'paper',test:c})
 })
}
export function cardFor(word:string,q:Question,entries:Entry[]){
 const term=word.toLowerCase()
 const vocab=entries.find(e=>e.kind==='items'&&e.data.word.toLowerCase()===term)
 const meaning=vocab?.kind==='items'?vocab.data.meaning_vi:''
 return {id:'toeic-word:'+term,type:'basic' as const,front:word,
  back:[meaning,q.stem.replace(/_{2,}/g,()=>q.options[q.answer]),q.explanation_vi].filter(Boolean).join('\n'),
  chapter:'Part '+q.part,tags:['TOEIC','Part-'+q.part,...(meaning?[]:['cần-bổ-sung-nghĩa'])],source:q.source,license:q.license}
}
export function saveWord(word:string,q:Question,entries:Entry[]){
 return db.transaction('rw',db.decks,db.entries,async()=>{
  const data=cardFor(word,q,entries)
  const deck='toeic-words'
  if(await db.entries.get(['cards',data.id]))return false
  if(!await db.decks.get(deck))await db.decks.add({id:deck,name:'Từ lạ trong đề',subject:'TOEIC',deadline:''})
  await db.entries.add({kind:'cards',deck,data})
  return true
 })
}
