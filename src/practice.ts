import {sm2,type Schedule} from './scheduler'
import type {Backup} from './schema'
import {vietnamDate} from './db'

export function shuffled<T>(list:T[]){
 const out=list.slice()
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
export type Token={word:string,group:string}
export function distanceOrder<T extends Token>(entries:T[],recent:Token[]=[]){
 const pool=shuffled(entries)
 const result:T[]=[]
 const history=recent.slice(-3)
 let relaxed=0
 while(pool.length){
  const freq=new Map<string,number>()
  for(const x of pool)for(const k of ['w'+x.word,...(x.group?['g'+x.group]:[])])freq.set(k,(freq.get(k)??0)+1)
  const weight=(x:T)=>Math.max(freq.get('w'+x.word)??0,freq.get('g'+x.group)??0)
  pool.sort((a,b)=>weight(b)-weight(a))
  let index=-1
  for(let n=history.length;n>=0;n--){
   const tail=history.slice(history.length-n)
   index=pool.findIndex(x=>tail.every(y=>y.word!==x.word&&(!x.group||x.group!==y.group)))
   if(index>=0){if(n<history.length)relaxed++;break}
  }
  const [next]=pool.splice(index,1)
  result.push(next)
  history.push(next)
  if(history.length>3)history.shift()
 }
 return {result,relaxed}
}
const variants=new Map<string,string>()
for(const pair of [
 'colour color','colours colors','favourite favorite','centre center','centres centers','theatre theater',
 'organise organize','organised organized','organisation organization','organisations organizations',
 'recognise recognize','realise realize','analyse analyze','programme program','labour labor',
 'neighbour neighbor','behaviour behavior','travelling traveling','travelled traveled','cancelled canceled',
 'catalogue catalog','cheque check','authorise authorize','apologise apologize','enrol enroll',
 'licence license','defence defense','metre meter','litre liter','grey gray','aeroplane airplane',
 'honour honor','flavour flavor','labelling labeling','customise customize','prioritise prioritize'
]){
 const [uk,us]=pair.split(' ')
 variants.set(uk,us)
}
function normalize(s:string){
 return s.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:"]/g,' ').trim().split(/\s+/).map(w=>variants.get(w)??w).join(' ')
}
export function grade(input:string,answer:string){
 const a=normalize(input),b=normalize(answer)
 if(a&&a===b)return 'correct'
 if(!a||b.length<4||Math.abs(a.length-b.length)>1)return 'wrong'
 let i=0
 while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++
 const typo=a.length===b.length?
   a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)):
   a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)
 return typo?'typo':'wrong'
}
export type Progress={schedule?:Schedule,level:number,hard:boolean,today:boolean,first:string,subject:string,attempts:number}
export function progress(events:Backup['events'],today:string){
 const map=new Map<string,Progress>()
 for(const e of [...events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
  if(!e.study)continue
  const {stage,quality,subject,repair}=e.study
  const day=vietnamDate(new Date(e.at))
  const p:Progress=map.get(e.itemId)??{level:0,hard:false,today:false,first:day,subject,attempts:0}
  if(stage>=0&&quality>=3)p.level=Math.max(p.level,stage+1)
  if(stage!==0){
    p.attempts++
    if(day===today)p.today=true
    if(quality<3)p.hard=true
    else if(repair)p.hard=false
    if(quality<3||stage===3||stage===-1&&(!p.schedule||p.schedule.due<=day))p.schedule=sm2.next(p.schedule,quality,day)
  }
  map.set(e.itemId,p)
 }
 return map
}
