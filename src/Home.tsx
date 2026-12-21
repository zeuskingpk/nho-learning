import {DomScene} from './Dom'
import {homeMood} from './domState'
import {useEffect,useMemo,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowRight,BookOpen,CalendarDays,Check,ChevronLeft,ChevronRight,Clock3,Flame,Headphones,Import,Layers,NotebookPen,Plus,RotateCcw,Target,X} from 'lucide-react'
import {type Store,savePlan,manual} from './db'
import {type Goal,goalModel} from './schema'
import {applies,dailyLog,distance,monday,segments,shift,streak,updatePlan,vietnamDate} from './daily'
import {progress} from './practice'
import {key} from './import'
import {subjects} from './Focus'
import './home.css'
import {DayBook} from './DayBook'
import {resumeLink,type Tests} from './Toeic'

const sources={words:'Từ mới hoàn tất L3',due:'Thẻ đến hạn theo lịch',reviews:'Thẻ đã ôn',toeic:'Câu TOEIC đã làm',focus:'Phút tập trung',manual:'Thói quen tự ghi nhận'}
const icons={words:BookOpen,due:Layers,reviews:RotateCcw,toeic:Headphones,focus:Clock3,manual:NotebookPen}
const colors={orange:'Cam',green:'Xanh lá',blue:'Xanh dương',purple:'Tím',rose:'Hồng',gold:'Vàng'}
const units={words:'từ',due:'thẻ',reviews:'thẻ',toeic:'câu',focus:'phút',manual:'lần'}
const stamp=(d:string)=>d.slice(8)+'/'+d.slice(5,7)
export function useDaily(store:Store){
 const [now,tick]=useState(Date.now)
 useEffect(()=>{
  const refresh=()=>tick(Date.now())
  const id=setInterval(refresh,store.timer?1000:15000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',refresh)}
 },[store.timer])
 const today=vietnamDate(new Date(now))
 const log=useMemo(()=>dailyLog([...store.events,...(store.timer?segments(store.timer,now):[])],new Set(store.entries.map(key))),[store.events,store.entries,store.timer,store.timer?now:today])
 return {today,log,chain:streak('day',today,d=>log.active.has(d))}
}
function GoalForm({goal,store,today,close}:{goal?:Goal,store:Store,today:string,close:()=>void}){
 const [source,setSource]=useState<Goal['source']>(goal?.source??'manual')
 const [color,setColor]=useState<Goal['color']>(goal?.color??'orange')
 const [error,warn]=useState('')
 const [confirm,ask]=useState(false)
 async function save(g:Goal,remove=false){
  try{await savePlan(updatePlan(store.plan,goalModel.parse(g),today,remove));close()}
  catch{warn('Kiểm tra tên, đơn vị và chỉ tiêu. Không lưu được thay đổi.')}
 }
 if(confirm&&goal)return <><p>Gỡ “{goal.name}” từ hôm nay? Lịch sử học vẫn được giữ.</p><button className="primary" onClick={()=>save(goal,true)}>Xác nhận gỡ</button></>
 return <form onSubmit={e=>{
  e.preventDefault()
  const fd=new FormData(e.currentTarget)
  const get=(k:string)=>String(fd.get(k)??'').trim()
  save({id:goal?.id??crypto.randomUUID(),source,color,name:get('name'),unit:get('unit'),target:Number(get('target')||1),period:get('period')==='week'?'week':'day',subject:get('subject')})
 }}>
 <label>Tên mục tiêu<input name="name" required maxLength={80} defaultValue={goal?.name} placeholder="Ví dụ: Đọc giáo trình"/></label>
 <label>Nguồn đếm<select value={source} onChange={e=>setSource(e.target.value as Goal['source'])}>{Object.entries(sources).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 {source==='focus'&&<><label>Môn học (trống để tính tất cả)<input name="subject" list="goal-subjects" defaultValue={goal?.subject}/></label>
 <datalist id="goal-subjects">{subjects(store).map(s=><option value={s} key={s}/>)}</datalist></>}
 {source==='due'?<small>Chỉ tiêu mỗi ngày tự điều chỉnh theo số thẻ đến hạn.</small>:<div className="scoreInputs">
 <label>Chỉ tiêu<input name="target" type="number" min="1" max="99999" defaultValue={goal?.target??1} required/></label>
 <label>Chu kỳ<select name="period" defaultValue={goal?.period??'day'}><option value="day">Mỗi ngày</option><option value="week">Mỗi tuần</option></select></label></div>}
 <label>Đơn vị<input key={source} name="unit" required maxLength={24} defaultValue={goal?.source===source?goal.unit:units[source]}/></label>
 <p>Màu</p><div className="palette">{Object.entries(colors).map(([k,v])=><button type="button" aria-label={v} aria-pressed={color===k} className={'tint '+k} key={k} onClick={()=>setColor(k as Goal['color'])}>{color===k&&<Check/>}</button>)}</div>
 {error&&<p role="alert">{error}</p>}
 <div className="launch"><button className="primary">Lưu mục tiêu</button>{goal&&<button type="button" className="outline" onClick={()=>ask(true)}>Gỡ mục tiêu</button>}</div>
 </form>
}
export function Home({store,tests,daily,upload,settings}:{store:Store,tests:Tests,daily:ReturnType<typeof useDaily>,upload:()=>void,settings:()=>void}){
 const {today,log}=daily
 const [chosen,select]=useState('')
 const date=chosen||today
 const start=monday(date)
 const plan=store.plan
 const goals=plan.goals.filter(g=>applies(g,date))
 const [compact,compactView]=useState(false)
 const [goal,edit]=useState<Goal>()
 const [adding,add]=useState(false)
 const [version,bump]=useState(0)
 const [error,warn]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 function open(g?:Goal,isAdd=false){
  edit(g);add(isAdd);bump(n=>n+1);warn('');dialog.current?.showModal()
 }
 const close=()=>dialog.current?.close()
 const states=useMemo(()=>progress(store.events,today),[store.events,today])
 const available=store.entries.filter(e=>['items','cards','points'].includes(e.kind))
 const hard=available.filter(e=>states.get(key(e))?.hard).length
 const dueErrors=tests.scheduled.filter(r=>r.due<=today).length
 const wrong=tests.mistakes.length
 const ongoing=tests.attempts.find(a=>!a.finished)
 const hasTest=store.entries.some(e=>e.kind==='questions')
 const canStudy=available.length||hasTest||ongoing
 const hasScore=plan.score!==null||plan.target!==null
 const remaining=plan.exam?distance(today,plan.exam):null
 const complete=(d:string)=>{
  const results=plan.goals.filter(g=>applies(g,d)&&g.period==='day'&&(g.source!=='toeic'||log.toeicFrom&&log.toeicFrom<=d)).map(g=>log.value(g,d)).filter(r=>r.target>0)
  return results.length>0&&results.every(r=>r.done)
 }
 const mood=homeMood(store,daily)
 return <section className="home">
 <section className="hero dashboard winterHero">
 <DomScene {...mood} focusing={store.timer?.started!=null}/>
 <div className="intro">
 {hasScore?<><button className="scorelink" onClick={settings}><Target size={18}/>Mục tiêu TOEIC</button>
 <div className="scores"><div>{plan.score??'—'}<small>Ước lượng</small></div><ArrowRight/><div>{plan.target??'—'}<small>Mục tiêu</small></div></div></>
 :<h2>{ongoing||available.length?'TOEIC Reading':hasTest?'Luyện TOEIC':'Bắt đầu cùng Nhớ'}</h2>}
 <div className="studyLaunch">
 <Link className="primary" to="/hoc-ngay">Học ngay <ArrowRight size={21}/></Link>
 {ongoing&&<Link className="resumeTest" to={resumeLink(ongoing.id)}>Làm tiếp bài TOEIC</Link>}
 </div>
  <button className="examday" onClick={settings}><CalendarDays size={17}/>{remaining===null?'Đặt ngày thi và điểm số':remaining>0?'Còn '+remaining+' ngày đến kỳ thi':remaining===0?'Hôm nay là ngày thi':'Ngày thi đã qua · '+stamp(plan.exam)}</button>

 </div></section>
 <div className="weekNav">
 <button aria-label="Lùi một tuần" onClick={()=>select(shift(date,-7))}><ChevronLeft/></button>
 <span>{stamp(start)} – {stamp(shift(start,6))}</span>
 <button aria-label="Tiến một tuần" onClick={()=>select(shift(date,7))}><ChevronRight/></button>
 </div>
 <div className="week">
 <button aria-label="Tuần trước" onClick={()=>select(shift(date,-7))}><ChevronLeft/></button>
 {Array.from({length:7},(_,i)=>{
  const d=shift(start,i),win=d<=today&&complete(d)
  return <button key={d} aria-label={stamp(d)+(win?' · Đủ mục tiêu':'')} aria-pressed={date===d} aria-current={today===d?'date':undefined} onClick={()=>select(d===today?'':d)}>
   <span>{i===6?'CN':'T'+(i+2)}</span><strong>{Number(d.slice(-2))}</strong>{win?<Check size={14}/>:<i/>}
  </button>
 })}
 <button aria-label="Tuần sau" onClick={()=>select(shift(date,7))}><ChevronRight/></button>
 </div>
 {date!==today&&<button className="backtoday" onClick={()=>select('')}>Về hôm nay · {stamp(today)}</button>}
 <DayBook store={store} today={today} date={date} select={d=>select(d===today?'':d)}>
 <div className={compact?"daygrid quickMode":"daygrid"}><div>
 <div className="row"><h2>{date===today?'Thói quen & mục tiêu':'Mục tiêu · '+stamp(date)+'/'+date.slice(0,4)}</h2>
 {date===today&&<button className="addGoal" aria-label="Tạo mục tiêu" onClick={()=>open()}>Tạo mới</button>}</div>
 <button className="compactToggle" aria-pressed={compact} onClick={()=>compactView(!compact)}>{compact?'Xem đầy đủ':'Ghi nhanh'}</button>
 {compact&&<small>Nhấn +1 cho thói quen nhập tay. Chạm tên để ghi số khác. Mục tự động lấy từ hoạt động học.</small>}
 {!goals.length&&<p>Chưa có mục tiêu cho ngày này.</p>}
 {goals.map(g=>{
  const {count,target,done}=log.value(g,date)
  const chain=date>today?0:streak(g.period,date,d=>plan.goals.some(a=>{
   const last=g.period==='week'&&d!==monday(date)?shift(d,6):g.period==='week'?date:d
   return a.id===g.id&&a.period===g.period&&applies(a,last)&&log.value(a,last).done
  }))
  const Icon=icons[g.source]
  return <div className={'goal tint '+g.color} key={g.id}>
   <progress aria-label={g.name} value={Math.min(count,target)} max={target||1}/>
   <button disabled={date!==today} aria-label={(compact&&g.source==='manual'?'Ghi nhận ':'Sửa ')+g.name} className="goalbody" onClick={()=>open(g,compact&&g.source==='manual')}>
   <span className="symbol"><Icon size={21}/></span>
   <span className="goalname">{g.name}<small>{g.source==='manual'?'Nhập tay':g.subject||'Tự động'} · {g.period==='week'?'tuần':'ngày'}</small></span>
   <span className="amount">{target?count+' / '+target:'Chưa đến hạn'}<small>{target?g.unit:''}</small></span>
   <span className="littlefire" title={chain+(g.period==='week'?' tuần':' ngày')}>{done?<Check size={16}/>:<Flame size={16}/>}{chain}</span>
   </button>
   {g.source==='manual'&&date===today&&<button aria-label={'Cộng '+g.name} onClick={()=>compact?manual(g.id,1).catch(()=>warn('Chưa lưu được hoạt động.')):open(g,true)}>{compact?'+1':<Plus size={20}/>}</button>}
  </div>
 })}
 </div>
 <section className="mistakes"><span className="symbol"><RotateCcw size={23}/></span><h3>Từ khó và lỗi cần sửa</h3>
 <small>{hard+wrong?hard+' thẻ khó · '+wrong+' lỗi TOEIC · khoảng '+Math.ceil((hard+wrong)*.5)+' phút':'Chưa có mục nào cần sửa.'}</small>
 {hard>0&&<Link className="outline" to="/on-tap?tab=hard&start=1">Ôn ngay <ArrowRight size={17}/></Link>}
 {dueErrors>0&&<Link className="primary" to="/toeic?part=errors">Ôn {dueErrors} câu đến hạn →</Link>}
 {wrong>0&&!dueErrors&&<Link className="outline" to="/toeic?part=errors">{hard?'Sổ lỗi TOEIC':'Ôn ngay'} <ArrowRight size={17}/></Link>}
 </section>
 </div>
 {error&&compact&&<p role="alert">{error}</p>}
 </DayBook>
 <dialog ref={dialog} aria-labelledby="goal-title">
 <div className="row"><h2 id="goal-title">{adding?'Ghi nhận hoạt động':goal?'Sửa mục tiêu':'Tạo mục tiêu'}</h2><button aria-label="Đóng" onClick={close}><X/></button></div>
 {adding&&goal?<form key={version} onSubmit={async e=>{
  e.preventDefault()
  const n=Number(new FormData(e.currentTarget).get('amount'))
  try{await manual(goal.id,n);close()}catch{warn('Chưa lưu được hoạt động.')}
 }}><label>{goal.name} · {goal.unit}<input required type="number" min={1} max={99999} name="amount" defaultValue={1}/></label><button className="primary">Ghi nhận</button>{error&&<p role="alert">{error}</p>}</form>:
 <GoalForm key={version} goal={goal} store={store} today={today} close={close}/>}
 </dialog>
 </section>
}
