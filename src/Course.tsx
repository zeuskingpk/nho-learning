import {bookmark,remember} from './bookmark'
import {useEffect,useState,useMemo} from 'react'
import {Link,useNavigate,useSearchParams} from 'react-router-dom'
import {ArrowRight,CheckCircle2,ChevronRight,BookOpen} from 'lucide-react'
import {record,type Entry,type Question} from './schema'
import {type Store,vietnamDate} from './db'
import {progress} from './practice'
import {key} from './import'
import {Session,type Run,type Unit} from './Session'
import {command,score} from './testsEngine'
import type {Tests} from './Toeic'
import './course.css'

type Lesson={id:string,title:string,stage:string,tip:string,en?:string,vi?:string,words:string[],questions:string[]}
type Bundle={entries:Entry[],units:Lesson[]}
export function useCourse(raw:Store){
 const [bundle,set]=useState<Bundle>()
 const [failed,fail]=useState(false)
 useEffect(()=>{
  fetch('./course/path.json').then(r=>r.json()).then(b=>{
   const entries:Entry[]=record.array().parse(b.entries)
   set({units:b.units,entries})
  }).catch(()=>fail(true))
 },[])
 const store=useMemo(()=>{
  if(!bundle)return raw
  const known=new Set(raw.entries.map(key))
  return {...raw,entries:[...bundle.entries.filter(e=>!known.has(key(e))),...raw.entries]}
 },[raw,bundle])
 return {store,units:bundle?.units??[],failed}
}
function Launch({open}:{open:()=>void}){
 useEffect(()=>{open()},[])
 return <p>Đang mở bài học…</p>
}
export function Course({store,units,tests,direct}:{direct?:boolean,store:Store,units:Lesson[],tests:Tests}){
 const [params,set]=useSearchParams()
 const navigate=useNavigate()
 const [run,start]=useState<Run & {lesson:string}>()
 const [mark]=useState(bookmark)
 const [moved,setMoved]=useState(false)
 useEffect(()=>{
  if(!run)return
  const moved=()=>setMoved(true)
  const local=()=>setMoved(false)
  window.addEventListener('nho-remote-position',moved)
  window.addEventListener('nho-change',local)
  return ()=>{
   window.removeEventListener('nho-remote-position',moved)
   window.removeEventListener('nho-change',local)
  }
 },[run])
 const [busy,lock]=useState(false)
 const [error,warn]=useState(false)
 const today=vietnamDate(new Date())
 const states=useMemo(()=>progress(store.events,today),[store.events,today])
 const id=params.get('bai')
 useEffect(()=>{window.scrollTo(0,0)},[id])
 if(!units.length)return <p>Đang mở khóa học…</p>
 const learned=(id:string)=>states.get('items:'+id)?.level===4
 const history=(u:Lesson)=>tests.attempts.filter(a=>a.testId==='course:'+u.id)
 const passed=(u:Lesson)=>history(u).some(a=>a.finished&&score(a).correct>=a.questions.length*.8)
 const done=(u:Lesson)=>u.words.every(learned)&&passed(u)
 const next=units.find(u=>!done(u))
 const active=(l:Lesson)=>history(l).some(a=>!a.finished)
 const saved=units.find(l=>l.id===mark?.lesson&&(!done(l)||active(l)||mark.quiz))
 function recent(){
  const byEvent=new Map<string,Lesson>()
  for(const l of units){
   if(!done(l))for(const w of l.words)byEvent.set('items:'+w,l)
   for(const a of history(l))if(!a.finished||!done(l))byEvent.set(a.id,l)
  }
  const event=store.events.filter(e=>(e.test||e.study&&e.study.stage>=0)&&byEvent.has(e.itemId)).sort((a,b)=>b.at.localeCompare(a.at))[0]
  return event&&byEvent.get(event.itemId)
 }
 const u=(direct?saved??recent():units.find(l=>l.id===id))??next??units[units.length-1]
 const pos=units.indexOf(u)
 const completed=units.filter(done).length
 const attempts=history(u)
 const current=attempts.find(a=>!a.finished)
 const last=attempts.find(a=>a.finished)
 const byId=new Map(store.entries.map(e=>[key(e),e]))
 const questions:Question[]=u.questions.flatMap(id=>{
  const e=byId.get('questions:'+id)
  if(e?.kind!=='questions')return []
  const ctx=byId.get('passages:'+e.data.passage_id)
  return [{...e.data,context:ctx?.kind==='passages'?ctx.data:undefined}]
 })
 const words:Unit[]=u.words.flatMap(id=>{
  const e=byId.get('items:'+id)
  if(e?.kind!=='items')return []
  return [{e,id:key(e),subject:'Từ vựng',group:'',word:e.data.word,state:states.get(key(e))}]
 })
 const fresh=words.filter(w=>w.state?.level!==4)
 const due=[...states.values()].filter(s=>s.schedule&&s.schedule.due<=today).length
 function study(){
  const queue=direct&&saved?mark?.queue:undefined
  const pending=queue?.flatMap(id=>fresh.filter(w=>w.id===id))??[]
  start({lesson:u.id,all:words,ordered:!!pending.length,selected:pending.length?pending:(fresh.length?fresh:words).slice(0,5),mode:'Trộn',learning:!!fresh.length,repair:false})
 }
 async function exam(){
  if(busy)return
  lock(true)
  try{
   const runId=current?.id??crypto.randomUUID()
   if(!current)await command(runId,{type:'start',testId:'course:'+u.id,title:'Bài '+(pos+1)+' · '+u.title,questions,mode:'practice',seconds:0})
   navigate('/toeic?run='+runId,{replace:direct})
  }catch{warn(true)}finally{lock(false)}
 }
 if(run)return <>{moved&&<button className="outline" onClick={()=>{
   if(direct)location.reload()
   else navigate('/hoc-ngay')
 }}>Học tiếp từ thiết bị khác →</button>}<Session lesson={'Bài '+(units.findIndex(l=>l.id===run.lesson)+1)+' · '+units.find(l=>l.id===run.lesson)?.title} run={run} onQueue={queue=>{if(run.learning)remember({lesson:run.lesson,queue})}} exit={()=>{
  if(direct)navigate('/lo-trinh?bai='+run.lesson,{replace:true})
  else start(undefined)
 }} course/></>
 function open(){
  const quiz=saved&&typeof mark?.quiz==='string'?mark.quiz:''
  if(/^v\d+-[123]$/.test(quiz))return navigate('/khoa-f?bai='+u.id.slice(1)+'&tab='+quiz.slice(-1),{replace:true})
  if(/^[1-4]\.\d+[a-z]?$/.test(quiz))return navigate('/khoa-f?nghe='+u.id.slice(1)+'&file='+quiz,{replace:true})
  if(current&&!(saved&&mark?.queue?.length))return exam()
  if(fresh.length)return study()
  if(!done(u)||current)return exam()
  navigate('/lo-trinh',{replace:true})
 }
 if(direct&&!error)return <Launch open={open}/>
 const link=(l:Lesson)=>set({bai:l.id})
 const vocab=u.id.startsWith('v')
 return <section className="pathway">
 <div className="roadCount"><b>TOEIC từ đầu</b><small>{completed} / {units.length} bài đạt</small></div>
 <progress aria-label="Tiến độ khóa TOEIC" max={units.length} value={completed}/>
 <article className="roadNow">
 <small>Bài {pos+1} · {u.stage}</small>
 <h2>{u.title}</h2>
 <p>{u.tip}</p>
 {u.en&&<blockquote><strong>{u.en}</strong><br/>{u.vi}</blockquote>}
 {due>0&&<Link to="/on-tap?tab=all&start=1">Ôn {due} mục đến hạn trước khi học →</Link>}
 {words.length>0&&<div className="roadStep"><span><b>Từ mới</b><small>Đã học {words.length-fresh.length}/{words.length} · mỗi lượt tối đa 5 từ</small></span>
 <button className={fresh.length?'primary':'outline'} onClick={study}>{fresh.length?'Học '+Math.min(5,fresh.length)+' từ':'Ôn lại'} <ArrowRight size={17}/></button></div>}
 {vocab&&<Link className="roadStep" to={'/khoa-f?bai='+u.id.slice(1)+'&tab=1'}><span><b>Bài tập từ vựng</b><small>Nối nghĩa, chọn đáp án và điền từ</small></span><ChevronRight/></Link>}
 {u.id==='l11'&&<Link className="roadStep" to="/khoa-f?nghe=11"><span><b>Nghe điền từ</b><small>27 ô luyện nghe theo tranh</small></span><ChevronRight/></Link>}
 <div className="roadStep"><span><b>{u.id.startsWith('b')?'Kiểm tra câu vừa học':'Luyện TOEIC'}</b>
 <small>{questions.length} câu · đạt từ {Math.ceil(questions.length*.8)} câu đúng{last?' · gần nhất '+score(last).correct+'/'+questions.length:''}</small></span>
 <button className={fresh.length||done(u)?'outline':'primary'} disabled={busy} onClick={exam}>{current?'Làm tiếp':last?'Làm lại':'Làm bài'} <ArrowRight size={17}/></button></div>
 {error&&<p role="alert">Không mở được bài. Hãy kiểm tra bộ nhớ thiết bị.</p>}
 {last&&!passed(u)&&<Link to="/toeic?part=errors">Ôn các câu sai →</Link>}
 {done(u)&&next&&<button className="primary" onClick={()=>link(next)}>Học bài tiếp theo <ArrowRight size={17}/></button>}
 {!next&&<p>Bạn đã hoàn thành khóa học. Hãy tiếp tục ôn theo lịch và luyện đề.</p>}
 </article>
 <h2>Lộ trình</h2>
 <p>Mỗi ngày học 20–30 phút. Ôn thẻ đến hạn, học 5–10 từ rồi luyện câu. Học hết từ và đạt ít nhất 80% phần kiểm tra để hoàn thành bài.</p>
 {[...new Set(units.map(l=>l.stage))].map((stage,j)=>{
 const list=units.filter(l=>l.stage===stage)
 return <details key={stage+u.id} open={u.stage===stage}><summary>{j+1}. {stage} · {list.filter(done).length}/{list.length}</summary>
 {list.map(l=><button key={l.id} aria-current={l===u?'step':undefined} onClick={()=>link(l)}><span>{done(l)?<CheckCircle2 size={19}/>:units.indexOf(l)+1}</span>{l.title}<ChevronRight size={15}/></button>)}</details>
 })}
 <Link to="/on-tap"><BookOpen size={17}/>Ôn theo lịch</Link>
 </section>
}
