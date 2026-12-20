import {liveQuery} from 'dexie'
import {db} from './db'
import {parseReading,entriesOf,readingKey,type Reading,type Lesson} from './reading'
import foundation from './foundation.json'
import {stages,stageCounts} from './courseProgress'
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

function LessonGuide({u}:{u:Lesson}){
 return <div className="lessonGuide">
 <p>{u.tip}</p>
 {u.en&&<blockquote>{u.en.split('\n').map((line,i)=><div key={i}><strong lang="en">{line}</strong><br/>{u.vi?.split('\n')[i]}</div>)}</blockquote>}
 {u.id==='b1'&&<>
 <p><b>Hỏi tên</b> · What’s your name? (Bạn tên gì?) Hãy thử đáp “I’m …” bằng tên của bạn.</p>
 <p><b>Giới thiệu người khác</b> · This is Lan. She is a teacher. (Đây là Lan. Cô ấy là giáo viên.)</p>
 <small>I am · You are · He/She/It is. Dùng a trước student hoặc teacher khi nói về một người. Tên riêng như Mai không cần a.</small>
 </>}
 {u.id==='v6'&&<>
 <p><b>To + V-ing</b> · Trong object to và be committed to, to là giới từ. Nếu theo sau là động từ, dùng V-ing. Sau avoid, admit, deny cũng dùng V-ing.</p>
 <p><b>To + động từ nguyên mẫu</b> · Dùng sau be expected, be likely, một số danh từ (time to learn) và tính từ (happy to help).</p>
 <p><b>Chia động từ</b> · Either of và neither of thường đi với số ít trong văn viết. Với either … or, chia theo chủ ngữ gần động từ. The number of chỉ một con số, còn a number of có nghĩa là nhiều.</p>
 </>}
 </div>
}
const starter={units:foundation.units as Lesson[],entries:record.array().parse(entriesOf(foundation as unknown as Pick<Reading,'entries'>))}
export function useCourse(raw:Store){
 const [course,set]=useState<Reading>()
 const [loaded,ready]=useState(false)
 const [failed,fail]=useState(false)
 useEffect(()=>{
  const sub=liveQuery(()=>db.meta.get(readingKey)).subscribe({
   next(row){
    try{set(row?parseReading(JSON.parse(row.value)):undefined);fail(false)}
    catch{fail(true)}
    ready(true)
   },
   error(){fail(true);ready(true)}
  })
  return ()=>sub.unsubscribe()
 },[])
 const bundle=useMemo(()=>course?{units:course.units,entries:entriesOf(course)}:starter,[course])
 const store=useMemo(()=>{
  if(!bundle)return raw
  const known=new Set(raw.entries.map(key))
  return {...raw,entries:[...bundle.entries.filter(e=>!known.has(key(e))),...raw.entries.filter(e=>e.kind!=='questions'||e.data.part>=5)]}
 },[raw,bundle])
 return {store,units:loaded?bundle.units:[],course,failed}
}
const grammarTopics=['Loại từ và hậu tố','Các thì cơ bản','Các thì hoàn thành','Câu bị động','Mệnh đề quan hệ','So sánh','Câu điều kiện','Đại từ, mạo từ và lượng từ','Giới từ và liên từ']
function Launch({open}:{open:()=>void}){
 useEffect(()=>{open()},[])
 return <p>Đang mở bài học…</p>
}
export function Course({store,units,tests,direct,settings}:{settings:()=>void,direct?:boolean,store:Store,units:Lesson[],tests:Tests}){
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
 const legacy=store.events.some(e=>e.test?.type==='start'&&e.test.testId==='course:final')
 const u=(direct?saved??recent():units.find(l=>l.id===(id==='final'?'r48':id)))??next??units[units.length-1]
 const pos=u.order-1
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
 const counts=stageCounts(words.map(w=>w.state?.level??0))
 const due=store.entries.filter(e=>{const d=states.get(key(e))?.schedule?.due;return d&&d<=today}).length
 function study(){
  const queue=bookmark()
  const savedIds=queue?.lesson===u.id?queue.queue:undefined
  const pending=savedIds?.flatMap(id=>fresh.filter(w=>w.id===id))??[]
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
 const sessionLesson=run&&units.find(l=>l.id===run.lesson)
 if(run&&sessionLesson)return <>{moved&&<button className="outline" onClick={()=>{
   if(direct)location.reload()
   else navigate('/hoc-ngay')
 }}>Học tiếp từ thiết bị khác →</button>}<Session guide={['b1','v6'].includes(run.lesson)?<LessonGuide u={sessionLesson}/>:undefined} lesson={'Bài '+(sessionLesson.order)+' · '+sessionLesson.title} run={run} onQueue={queue=>{if(run.learning)remember({lesson:run.lesson,queue})}} exit={()=>{
  if(direct)navigate('/lo-trinh?bai='+run.lesson,{replace:true})
  else start(undefined)
 }} course/></>
 function open(){
  const quiz=saved&&typeof mark?.quiz==='string'?mark.quiz:''
  if(/^v\d+-[123]$/.test(quiz))return navigate('/khoa-f?bai='+u.id.slice(1)+'&tab='+quiz.slice(-1),{replace:true})
  if(current&&!(saved&&mark?.queue?.length))return exam()
  if(fresh.length)return study()
  if(!done(u)||current)return exam()
  navigate('/lo-trinh',{replace:true})
 }
 const starterOnly=units.length===10
 if((direct&&starterOnly&&((mark&&/^(v|r)/.test(mark.lesson))||!next))||
  (starterOnly&&id&&/^(v|r)/.test(id)))return <section className="pathway roadNow"><h2>Tiếp tục lộ trình Reading</h2><p>Nhập gói cá nhân để mở bài và nhận lại tiến độ theo mã cũ.</p><button className="primary" onClick={settings}>Nhập học liệu Reading</button><Link to="/lo-trinh">Về lộ trình</Link></section>
 if(direct&&!error)return <Launch open={open}/>
 const link=(l:Lesson)=>{set({bai:l.id});window.scrollTo(0,0)}
 const vocab=u.id.startsWith('v')
 return <section className="pathway">
 <div className="roadCount"><b>TOEIC Reading</b><small>{completed} / {units.length} bài đạt</small></div>
 <progress aria-label="Tiến độ khóa TOEIC" max={units.length} value={completed}/>
 {starterOnly&&<article className="roadNow"><h3>10 bài nền tảng có sẵn</h3><p>Nhập tệp cá nhân trong Cài đặt để học đủ 44 bài. Tiến độ cũ được giữ theo mã bài.</p><button className="outline" onClick={settings}>Nhập học liệu Reading</button></article>}
 <article className="roadNow">
 <small>Bài {pos+1} · {u.stage}</small>
 <h2>{u.title}</h2>
 <LessonGuide u={u}/>
 {legacy&&u.id==='r48'&&<p>Bài tổng ôn 40 câu cũ vẫn được lưu trong lịch sử dữ liệu. Bài Reading 19 câu tính điểm riêng.</p>}
 {due>0&&<Link to="/on-tap?tab=all&start=1">Ôn {due} mục đến hạn trước khi học →</Link>}
 {words.length>0&&<>
 <div className="roadStep"><span><b>Hoàn thành {counts[3]}/{words.length} từ</b><small>Mỗi từ hoàn thành khi qua L3.</small></span>
 <button className={fresh.length?'primary':'outline'} onClick={study}>{fresh.length?counts[0]>counts[3]?'Học tiếp':'Học '+Math.min(5,fresh.length)+' từ':'Ôn lại'} <ArrowRight size={17}/></button></div>
 <small>Số từ đã qua từng mức · tối đa 5 từ mỗi lượt</small>
 <ol className="stageCounts">{stages.map((label,i)=><li key={i}>
 <span>L{i} · {label}</span><b>{counts[i]}/{words.length}</b>
 <progress aria-label={label} value={counts[i]} max={words.length}/>
 </li>)}</ol></>}
 {vocab&&<Link className="roadStep" to={'/khoa-f?bai='+u.id.slice(1)+'&tab=1'}><span><b>Bài tập từ vựng</b><small>{u.id==='v6'?'30 thẻ (3 thẻ đã gặp ở bài 15) · 10 câu nối nghĩa, 17 câu chia động từ, 14 câu điền từ':'Nối nghĩa, chọn đáp án và điền từ'}</small></span><ChevronRight/></Link>}
 <div className="roadStep"><span><b>{u.id.startsWith('b')?'Kiểm tra câu vừa học':u.id==='r48'?'Tổng ôn · Hiện đáp án sau mỗi câu':u.id==='v6'?'Kiểm tra hòa hợp chủ ngữ – động từ':vocab?'Chọn từ hoàn thành câu · Part 5':'Luyện TOEIC'}</b>
 <small>{questions.length} câu · đạt từ {Math.ceil(questions.length*.8)} câu đúng{last?' · gần nhất '+score(last).correct+'/'+questions.length:''}</small></span>
 <button className={fresh.length||done(u)?'outline':'primary'} disabled={busy} onClick={exam}>{current?'Làm tiếp':last?'Làm lại':'Làm bài'} <ArrowRight size={17}/></button></div>
 {error&&<p role="alert">Không mở được bài. Hãy kiểm tra bộ nhớ thiết bị.</p>}
 {last&&!passed(u)&&<Link to="/toeic?part=errors">Ôn các câu sai →</Link>}
 {done(u)&&next&&<button className="primary" onClick={()=>link(next)}>Học bài tiếp theo <ArrowRight size={17}/></button>}
 {!next&&!starterOnly&&<p>Bạn đã hoàn thành khóa học. Hãy tiếp tục ôn theo lịch và luyện đề.</p>}
 </article>
 <h2>Lộ trình</h2>
 <p>Số bài theo giáo trình cũ. Mỗi ngày học 20–30 phút. Ôn thẻ đến hạn, học 5–10 từ rồi luyện câu. Học hết từ và đạt ít nhất 80% phần kiểm tra để hoàn thành bài.</p>
 <p className="readingPlan">Đánh giá đầu vào · Dự kiến 40 câu. Bạn có thể học ngay từ bài nền tảng.</p>
 {[...new Set(units.map(l=>l.stage))].map((stage,j)=>{
 const list=units.filter(l=>l.stage===stage)
 const count=list.filter(done).length
 return <details key={stage+u.id} open={u.stage===stage}><summary>{j+1}. {stage} · {count}/{list.length}
 <progress aria-label={'Tiến độ '+stage} max={list.length} value={count}/></summary>
 {list.map((l,i)=>{
 const grammar=j===1&&i%3===2?Math.floor(i/3)+1:j===2&&[2,5,8,10].includes(i)?6+Math.floor(i/3):0
 return <div key={l.id}><button aria-current={l===u?'step':undefined} onClick={()=>link(l)}>
 <span>{done(l)?<CheckCircle2 aria-label="Đã đạt" size={19}/>:l.order}</span>
 <span>{l.title}<small>{done(l)?'Đã đạt':active(l)||l.words.some(w=>states.has('items:'+w))||history(l).length?'Đang học':'Chưa học'}</small></span><ChevronRight size={15}/></button>
 {grammar>0&&<small className="readingPlan">G{grammar} · {grammarTopics[grammar-1]} · Sắp có</small>}</div>
 })}
 {j===2&&<small className="readingPlan">G10 · Tổng hợp bẫy Part 5 · Sắp có</small>}
 </details>
 })}
 <p className="readingPlan">{starterOnly?'Tiếp theo · Từ vựng công sở, từ theo chủ đề và đọc hiểu. ':''}Dự kiến bổ sung 8 bài Part 6, 16 bài Part 7 và 4 đề thi thử. Bài chưa mở không tính vào tiến độ.</p>
 <Link to="/on-tap"><BookOpen size={17}/>Ôn theo lịch</Link>
 </section>
}
