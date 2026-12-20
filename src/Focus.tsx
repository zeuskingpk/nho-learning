import {useEffect,useRef,useState} from 'react'
import {Timer as Clock,X,Pause,Play,Square} from 'lucide-react'
import {timerAction,type Store,savePlan} from './db'
import {elapsed} from './daily'
import {createPortal} from 'react-dom'

export function subjects(store:Store){
 return Array.from(new Set(['TOEIC','Từ vựng','Ngữ pháp',...store.decks.map(d=>d.subject),...store.plan.goals.map(g=>g.subject),...store.events.map(e=>e.subject??'')].filter(Boolean)))
}
function display(ms:number){
 const seconds=Math.floor(ms/1000)
 const pad=(n:number)=>String(n).padStart(2,'0')
 return (seconds>=3600?pad(Math.floor(seconds/3600))+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60)
}
export function Focus({store,notify}:{store:Store,notify:(s:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const t=store.timer
 const [now,tick]=useState(Date.now)
 const [down,set]=useState(true)
 const [subject,choose]=useState('TOEIC')
 const [error,warn]=useState('')
 const [busy,lock]=useState(false)
 const clock=t?display(t.duration?Math.max(0,Math.ceil((t.duration-elapsed(t,now))/1000)*1000):elapsed(t,now)):''
 useEffect(()=>{
  if(!t||t.started===null)return
  const refresh=()=>tick(Date.now())
  refresh()
  const id=setInterval(refresh,500)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',refresh)}
 },[t])
 useEffect(()=>{
  if(t&&t.duration&&elapsed(t,now)>=t.duration){
   timerAction('finish',t).then(ok=>{if(ok){notify('Đã hoàn thành '+t.duration/60000+' phút · '+t.subject);dialog.current?.close()}}).catch(()=>warn('Không lưu được phiên. Hãy kiểm tra bộ nhớ.'))
  }
 },[now,t])
 async function run(action:'pause'|'resume'|'stop'|'start',duration=0){
  lock(true);warn('')
  try{
   const ok=await timerAction(action,t??{id:crypto.randomUUID(),started:null,elapsed:0,subject:subject.trim(),duration})
   if(ok&&action==='stop'&&t){
    notify('Đã lưu '+display(elapsed(t,Date.now()))+' tập trung · '+t.subject)
    dialog.current?.close()
   }
   tick(Date.now())
  }catch{warn('Không thể lưu phiên. Kiểm tra môn học và bộ nhớ.')}finally{lock(false)}
 }
 return <>
 <button className={t?'running':''} aria-label="Hẹn giờ tập trung" onClick={()=>dialog.current?.showModal()}>{!t?<Clock/>:<>{t.started===null?'Ⅱ ':''}{clock}</>}</button>
 {createPortal(<dialog ref={dialog} className="focusModal" aria-labelledby="focus-title">
 <div className="row"><h2 id="focus-title">Tập trung</h2><button aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button></div>
 {t?<><p>{t.subject} · {t.started===null?'Đã tạm dừng':t.duration?'Đếm ngược':'Bấm giờ'}</p>
 <div className="dial">{clock}</div>
 <div className="launch"><button disabled={busy} className="primary" onClick={()=>run(t.started===null?'resume':'pause')}>{t.started===null?<><Play/>Tiếp tục</>:<><Pause/>Tạm dừng</>}</button>
 <button className="outline" disabled={busy} onClick={()=>run('stop')}><Square size={17}/>Dừng và lưu</button></div>
 <small>Bạn có thể đóng cửa sổ này. Đồng hồ vẫn chạy khi chuyển trang.</small></>:
 <form onSubmit={e=>{e.preventDefault();run('start',down?Number(new FormData(e.currentTarget).get('minutes'))*60000:0)}}>
 <div className="chips"><button type="button" aria-pressed={down} onClick={()=>set(true)}>Đếm ngược</button><button type="button" aria-pressed={!down} onClick={()=>set(false)}>Bấm giờ</button></div>
 <label>Môn học<input list="focus-list" value={subject} required onChange={e=>choose(e.target.value)}/></label>
 <datalist id="focus-list">{subjects(store).map(s=><option key={s} value={s}/>)}</datalist>
 {down&&<label>Thời lượng (phút)<input name="minutes" type="number" min={1} max={1440} defaultValue={25} required/></label>}
 <button className="primary" disabled={busy||!subject.trim()}><Play size={18}/>Bắt đầu</button></form>}
 {error&&<p role="alert">{error}</p>}
 </dialog>,document.body)}</>
}
export function Exam({store,done}:{store:Store,done:()=>void}){
 const [error,warn]=useState(false)
 const {score,target,exam}=store.plan
 return <form className="exam" onSubmit={async e=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  const n=(k:string)=>data.get(k)?Number(data.get(k)):null
  try{await savePlan({...store.plan,score:n('score'),target:n('target'),exam:String(data.get('exam'))});done()}catch{warn(true)}
 }}>
 <h3>Mục tiêu TOEIC</h3>
 <small>Có thể bỏ trống cả ba ô.</small>
 <div className="scoreInputs">
 <label>Điểm ước lượng<input name="score" type="number" min="10" max="990" defaultValue={score??''}/></label>
 <label>Điểm mục tiêu<input name="target" type="number" min="10" max="990" defaultValue={target??''}/></label></div>
 <label>Ngày thi<input name="exam" type="date" defaultValue={exam}/></label>
 <button className="outline">Lưu mục tiêu TOEIC</button>
 {error&&<small role="alert">Không lưu được mục tiêu.</small>}
 </form>
}
