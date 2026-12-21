import {vietnamDate,applies} from './daily'
import type {Store} from './db'
import type {useDaily} from './Home'
import {charts,interval} from './stats'
import {mins} from './organizer'

export function todayCards(store:Pick<Store,'events'|'entries'>,today:string){
 const seen=new Map<string,string>()
 for(const e of store.events)if(e.study&&e.itemId.startsWith('items:')&&vietnamDate(new Date(e.at))===today){
  const first=seen.get(e.itemId)
  if(!first||e.at<first)seen.set(e.itemId,e.at)
 }
 const cards=store.entries.flatMap(e=>e.kind==='items'&&seen.has('items:'+e.data.id)?
  [{id:e.data.id,word:e.data.word,meaning:e.data.meaning_vi}]:[])
 return cards.sort((a,b)=>seen.get('items:'+a.id)!.localeCompare(seen.get('items:'+b.id)!)||a.id.localeCompare(b.id))
}
export function homeMood(store:Store,{today,log,chain}:ReturnType<typeof useDaily>,date=new Date()){
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'}).format(date)
 const time=mins(clock)
 const goals=store.plan.goals.filter(g=>applies(g,today)&&g.period==='day').map(g=>log.value(g,today)).filter(r=>r.target>0)
 const tasks=store.organizer.filter(i=>i.kind==='task'&&i.day===today)
 const done=tasks.filter(i=>i.done).length
 const logs=goals.filter(g=>g.done).length
 const message=(state:number,text:string)=>({state,text,logs})
 if(!log.studied.has(today)){
  const reminder=store.slots.some(s=>s.day===today&&Math.abs(time-mins(s.time))<6)
  return message(0,reminder?'Đến giờ học rồi bạn ơi!':time>=900?'Lửa nhỏ rồi, ôn một thẻ nhé?':'Đánh thức tớ bằng một thẻ nhé!')
 }
 if(store.timer?.started!=null)return message(4,'Tớ đang tập trung cùng bạn.')
 if(store.slots.some(s=>s.day===today&&Math.abs(time-mins(s.time))<6))return message(8,'Đến giờ học rồi bạn ơi!')
 if(goals.length&&logs===goals.length&&done===tasks.length){
  const month=interval('month',today)
  if(month.end===today){
   const maps=charts(store.plan.goals,log,month,today,month.start).filter(m=>m.total)
   if(maps.length&&maps.every(m=>m.completed===m.total))return message(10,'Cúp tháng này là của bạn!')
  }
  return time>=1200?message(11,'Xong hết rồi, ngủ ngon nhé!'):message(10,'Đủ mục tiêu hôm nay rồi!')
 }
 if(chain>=7&&log.active.has(today))return message(9,'Giữ lửa '+chain+' ngày liên tiếp!')
 if(done||logs)return message(6,'Thêm một bước rồi, cố lên!')
 return message(4,'Cùng học tiếp nhé!')
}
