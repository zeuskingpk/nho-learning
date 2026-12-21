import {blocks,clock,type Item} from './organizer'
import {useLayoutEffect,useRef,useState} from 'react'
import {CalendarDays,NotebookPen,Plus,X} from 'lucide-react'
import {monday,shift,segments,vietnamDate} from './daily'
import {saveSlot,type Store} from './db'
import type {Slot} from './schema'
import {subjects} from './Focus'
import './next.css'

const weekday=['T2','T3','T4','T5','T6','T7','CN']
const stamp=(day:string)=>day.slice(8)+'/'+day.slice(5,7)
export function Planner({store,date,select,journal,task}:{journal:boolean,task:(i:Item)=>void,store:Store,date:string,select:(d:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [draft,edit]=useState<Slot>()
 const [error,warn]=useState('')
 function open(s?:Slot){
  warn('');edit(s??{id:crypto.randomUUID(),day:date,time:'19:00',minutes:25,subject:''})
  dialog.current?.showModal()
 }
 async function save(s:Slot,remove=false,weeks=1){
  try{await saveSlot(s,remove,weeks);dialog.current?.close();if(!remove)select(s.day)}
  catch{warn('Không lưu được. Kiểm tra môn học, ngày và giờ.')}
 }
 const start=monday(date)
 const days=weekday.map((_,i)=>shift(start,i))
 const scroll=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const view=scroll.current
  const selected=view?.querySelector<HTMLElement>('.agDay[aria-pressed=true]')
  if(!view||!selected)return
  const column=view.querySelector<HTMLElement>('.dayLane[data-selected=true]')
  const first=column?.querySelector<HTMLElement>('.agBlock')??view.querySelector<HTMLElement>('.agBlock')
  const rect=view.getBoundingClientRect()
  view.scrollLeft+=selected.getBoundingClientRect().left-rect.left-56
  view.scrollTop=first?Math.max(0,view.scrollTop+first.getBoundingClientRect().top-rect.top-105):0
 },[date,journal,store.slots.length,store.organizer.length])
 const calendar=days.map(d=>blocks(d,store.slots,store.organizer))
 const first=Math.floor(Math.min(8,...calendar.flat().map(b=>b.start/60)))
 const last=Math.ceil(Math.max(18,...calendar.flat().map(b=>b.stop/60)))
 const hours=Array.from({length:Math.min(24,last)-first},(_,i)=>first+i)
 const allDay=store.organizer.filter(i=>i.kind==='task'&&!i.time&&days.includes(i.day))
 const rows=[...store.events,...(store.timer?segments(store.timer,Date.now()):[])].filter(e=>vietnamDate(new Date(e.at))===date)
 const log=new Map<string,{value:number,focus:boolean}>()
 for(const e of rows){
 const label=e.study?(e.action==='learn'?'Làm quen':'Ôn thẻ')+' · '+e.study.subject:e.action==='focus'?'Tập trung · '+e.subject:e.action==='manual'?store.plan.goals.find(g=>g.id===e.itemId)?.name||'Ghi nhận thủ công':e.action==='toeic'?'Trả lời TOEIC':e.test?.type==='finish'?'Nộp bài TOEIC':''
 if(label){
 const focus=e.action==='focus'
 const prev=log.get(label)
 log.set(label,{value:(prev?.value??0)+(e.amount??1),focus})
 }
 }
 return <section className="planner">
 {!journal?<><div className="row"><h2><CalendarDays size={20}/> Lịch tuần</h2><button className="addGoal" onClick={()=>open()}><Plus size={17}/>Thêm lịch</button></div>
 <small>Giờ Việt Nam · Chạm để sửa, vuốt ngang để xem thêm ngày.</small>
 <div className="agendaScroll" key={start} ref={scroll}>
 <div className="agenda" style={{gridTemplateColumns:'52px '+calendar.map(list=>'minmax('+Math.max(96,...list.map(b=>b.group.width*84))+'px,1fr)').join(' ')}}>
 <span className="corner">Giờ</span>
 {days.map((d,i)=><button key={d} className="agDay" onClick={()=>select(d)} aria-pressed={d===date}>{weekday[i]} · {stamp(d)}</button>)}
 {!!allDay.length&&<><small>Cả ngày</small>{days.map(d=><div key={d}>{allDay.filter(i=>i.day===d).map(i=><button className={'agAll tint '+i.color} key={i.id} onClick={()=>task(i)}>{i.done?'✓ ':''}{i.title}</button>)}</div>)}</>}
 <div className="hours">{hours.map(h=><small key={h}>{clock(h*60)}</small>)}</div>
 {calendar.map((list,i)=><div className="dayLane" style={{minHeight:(last-first)*60}} data-selected={days[i]===date} key={days[i]}>
 {list.map(b=>{
 const color=b.task?.color??(['green','purple','orange','blue','rose','gold'][Array.from(b.title).reduce((n,x)=>n+x.charCodeAt(0),0)%6])
 const time=clock(b.start)+(b.slot?'–'+(b.end===1440?'24:00':clock(b.end)):'')
 return <button key={b.task?'task'+b.task.id:b.slot!.id} className={'agBlock tint '+color}
 style={{top:b.start-first*60,height:b.stop-b.start-1,left:b.lane*100/b.group.width+'%',width:100/b.group.width+'%'}}
 onClick={()=>b.task?task(b.task):open(b.slot)} title={b.title+' · '+time}>
 <b>{b.task?.done?'✓ ':''}{b.title}</b><span>{time}</span></button>
 })}
 </div>)}
 </div></div>
 <div className="agSummary"><b>Ngày {stamp(date)}</b>
 {calendar[days.indexOf(date)].map(b=><button key={b.task?'task'+b.task.id:b.slot!.id} onClick={()=>b.task?task(b.task):open(b.slot)}>
 <time>{clock(b.start)}{b.slot?' – '+(b.end===1440?'24:00':clock(b.end)):''}</time>{b.title}</button>)}
 {!calendar[days.indexOf(date)].length&&<small>Chưa có mục nào đặt giờ.</small>}</div>
 {!calendar.flat().length&&!allDay.length&&<small>Tuần này chưa có lịch. Chọn ngày rồi thêm buổi học.</small>}</>:<>
 <div className="row"><h2><NotebookPen size={20}/> Hoạt động tự ghi</h2><small>{stamp(date)}/{date.slice(0,4)}</small></div>
 {!log.size?<small>Chưa có hoạt động trong ngày này.</small>:Array.from(log,([k,{value:v,focus}])=><div className="journalRow" key={k}><span>{k}</span><b>{focus?(v<60000?'Dưới 1':Math.floor(v/60000))+' phút':v}</b></div>)}
 </>}
 <dialog ref={dialog} aria-labelledby="slot-title"><div className="row"><h2 id="slot-title">Lịch học</h2><button aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button></div>
 {draft&&<form key={draft.id} onSubmit={e=>{
 e.preventDefault()
 const f=new FormData(e.currentTarget)
 save({...draft,subject:String(f.get('subject')).trim(),day:String(f.get('day')),time:String(f.get('time')),minutes:Number(f.get('minutes'))},false,Number(f.get('weeks')||1))
 }}>
 <label>Môn học<input name="subject" list="slotSubjects" defaultValue={draft.subject} required/></label>
 <datalist id="slotSubjects">{subjects(store).map(s=><option key={s}>{s}</option>)}</datalist>
 <label>Ngày học<input name="day" type="date" required defaultValue={draft.day}/></label>
 <label>Giờ bắt đầu<input name="time" type="time" required defaultValue={draft.time}/></label>
 <label>Thời lượng (phút)<input name="minutes" type="number" min={1} max={1440} defaultValue={draft.minutes} required/></label>
 {!store.slots.some(s=>s.id===draft.id)&&<label>Lặp hằng tuần<select name="weeks">{[1,2,4,8,12].map(n=><option key={n} value={n}>{n===1?'Không lặp':n+' buổi, kể cả buổi đầu'}</option>)}</select><small>Mỗi buổi được lưu và chỉnh sửa riêng.</small></label>}
 {error&&<p role="alert">{error}</p>}
 <div className="launch"><button className="primary">Lưu lịch</button>{store.slots.some(s=>s.id===draft.id)&&<button className="outline" type="button" onClick={()=>{if(window.confirm('Xóa buổi học này khỏi lịch?'))save(draft,true)}}>Xóa lịch</button>}</div>
 </form>}</dialog>
 </section>
}
