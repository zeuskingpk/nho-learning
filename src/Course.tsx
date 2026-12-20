import {curriculum,type CourseUnit} from './curriculum'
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
import {progress,shuffled} from './practice'
import {key} from './import'
import {Session,type Run,type Unit} from './Session'
import {command,score} from './testsEngine'
import type {Tests} from './Toeic'
import './course.css'

function LessonGuide({u}:{u:CourseUnit}){
 return <div className="lessonGuide">
 <p>{u.tip}</p>
 {!!u.examples?.length&&<blockquote>{u.examples.map(([en,vi])=><div key={en}><strong lang="en">{en}</strong><br/>{vi}</div>)}</blockquote>}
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
function Launch({open}:{open:()=>void}){
 useEffect(()=>{open()},[])
 return <p>Đang mở bài học…</p>
}
export function Course({store,units:base,tests,direct,settings}:{settings:()=>void,direct?:boolean,store:Store,units:Lesson[],tests:Tests}){
 const units=useMemo(()=>curriculum(base),[base])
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
 if(!base.length)return <p>Đang mở khóa học…</p>
 const learned=(id:string)=>states.get('items:'+id)?.level===4
 const history=(u:Lesson)=>tests.attempts.filter(a=>a.testId==='course:'+u.id)
 const timed=(u:CourseUnit)=>u.type==='test'&&!!u.code
 const passed=(u:CourseUnit)=>history(u).some(a=>a.finished&&(timed(u)||score(a).correct>=a.questions.length*.8))
 const done=(u:Lesson)=>u.words.every(learned)&&passed(u)
 const next=units.find(u=>u.code!=='D'&&!done(u))??units.find(u=>!done(u))
 const active=(l:Lesson)=>history(l).some(a=>!a.finished)
 const saved=units.find(l=>l.id===mark?.lesson&&(!done(l)||active(l)||mark.quiz))
 function recent(){
  const byEvent=new Map<string,CourseUnit>()
  for(const l of units){
   if(!done(l))for(const w of l.words)byEvent.set('items:'+w,l)
   for(const a of history(l))if(!a.finished||!done(l))byEvent.set(a.id,l)
  }
  const event=store.events.filter(e=>(e.test||e.study&&e.study.stage>=0)&&byEvent.has(e.itemId)).sort((a,b)=>b.at.localeCompare(a.at))[0]
  return event&&byEvent.get(event.itemId)
 }
 const legacy=store.events.some(e=>e.test?.type==='start'&&e.test.testId==='course:final')
 const u=(direct?saved??recent():units.find(l=>l.id===(id==='final'?'r48':id)))??next??units[units.length-1]
 const name=u.code||'Bài '+u.order
 const diagnostic=units[0]
 const previous=history(diagnostic).filter(a=>a.finished)
 const after=units.slice(units.indexOf(u)+1).find(l=>!done(l))??next
 const completed=units.filter(done).length
 const attempts=history(u)
 const current=attempts.find(a=>!a.finished)
 const last=attempts.find(a=>a.finished)
 const byId=new Map(store.entries.map(e=>[key(e),e]))
 const questions:Question[]=u.paper??u.questions.flatMap(id=>{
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
 async function exam(mode:'practice'|'exam'='practice'){
  if(busy)return
  lock(true)
  try{
   const runId=current?.id??crypto.randomUUID()
   if(!current)await command(runId,{type:'start',testId:'course:'+u.id,title:name+' · '+u.title,questions,mode,seconds:mode==='exam'?(u.seconds??questions.length*(questions[0].part===5&&u.id!=='r48'?20:60)):0})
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
  if(u.code)return navigate('/lo-trinh?bai='+u.id,{replace:true})
  if(fresh.length)return study()
  if(!done(u)||current)return exam()
  navigate('/lo-trinh',{replace:true})
 }
 const starterOnly=base.length===10
 if((direct&&starterOnly&&(mark&&/^(v|r)/.test(mark.lesson)&&!units.some(l=>l.id===mark.lesson)))||
  (starterOnly&&id&&/^(v|r|final)/.test(id)&&!units.some(l=>l.id===id)))return <section className="pathway roadNow"><h2>Tiếp tục lộ trình Reading</h2><p>Nhập gói cá nhân để mở bài và nhận lại tiến độ theo mã cũ.</p><button className="primary" onClick={settings}>Nhập học liệu Reading</button><Link to="/lo-trinh">Về lộ trình</Link></section>
 if(direct&&!error)return <Launch open={open}/>
 const link=(l:Lesson)=>{set({bai:l.id});window.scrollTo(0,0)}
 const vocab=u.id.startsWith('v')
 return <section className="pathway">
 <div className="roadCount"><b>TOEIC Reading</b><small>{completed} / {units.length} bài đạt</small></div>
 <progress aria-label="Tiến độ khóa TOEIC" max={units.length} value={completed}/>
 {starterOnly&&<article className="roadNow"><h3>Học ngay với 49 bài và đề</h3><p>Nhập gói cá nhân để mở thêm 34 bài cũ. Giữ nguyên điểm và lịch ôn.</p><button className="outline" onClick={settings}>Nhập học liệu Reading</button></article>}
 <div className="readingNav">
 <button onClick={()=>link(diagnostic)}>Đánh giá đầu vào{previous.length?' · '+score(previous[0]).correct+'/40':''}</button>
 <button onClick={()=>link(units.find(l=>l.code==='T1')!)}>4 đề thi thử</button>
 <Link to="/toeic?part=errors">Sổ lỗi</Link></div>
 <article className="roadNow">
 <small>{name} · {u.stage}{u.paper&&u.type!=='test'?' · '+u.paper[0].difficulty:''}</small>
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
 </li>)}</ol>
 <details><summary>Luyện gõ thêm</summary>
 <small>Mỗi lượt tối đa 5 từ. Lượt luyện thêm không thay đổi lịch ôn hoặc mức L0–L3.</small>
 {['Ngữ cảnh','Gõ nguyên câu'].map(mode=><button key={mode} onClick={()=>start({lesson:u.id,all:words,selected:shuffled(words).slice(0,5),mode,learning:false,repair:false,extra:true})}>{mode==='Ngữ cảnh'?'Điền từ trong câu':mode}</button>)}
 </details></>}
 {vocab&&<Link className="roadStep" to={'/khoa-f?bai='+u.id.slice(1)+'&tab=1'}><span><b>Bài tập từ vựng</b><small>{u.id==='v6'?'30 thẻ (3 thẻ đã gặp ở bài 15) · 10 câu nối nghĩa, 17 câu chia động từ, 14 câu điền từ':'Nối nghĩa, chọn đáp án và điền từ'}</small></span><ChevronRight/></Link>}
 <div className="roadStep"><span><b>{timed(u)?'Thi có bấm giờ':u.type==='grammar'||vocab?'Hoàn thành câu · Part 5':u.type==='reading'?'Luyện đọc hiểu':u.id==='r48'?'Tổng ôn · Part 5–7':'Kiểm tra bài học'}</b>
 <small>{questions.length} câu · {timed(u)?'nộp để hoàn thành':'đạt từ '+Math.ceil(questions.length*.8)+' câu đúng'}{last?' · gần nhất '+score(last).correct+'/'+questions.length:''}</small></span>
 {current?<button className="primary" disabled={busy} onClick={()=>exam()}>Làm tiếp <ArrowRight size={17}/></button>:<div className="readingActions">
 {!timed(u)&&<button className={fresh.length||done(u)?'outline':'primary'} disabled={busy} onClick={()=>exam()}>{last?'Học lại':'Học'} <ArrowRight size={17}/></button>}
 <button className={timed(u)?'primary':'outline'} disabled={busy} onClick={()=>exam('exam')}>Thi · {timed(u)?u.seconds!/60+' phút':questions[0]?.part===5&&u.id!=='r48'?'20 giây/câu':'1 phút/câu'}</button>
 </div>}</div>
 {!timed(u)&&<small>Học hiện lời giải sau mỗi lựa chọn. Thi tính giờ chung cho cả bài và chỉ hiện đáp án khi nộp.</small>}
 {u.code&&<small className="draftNote">Câu tự biên soạn · Chờ bạn duyệt. Có thể báo lỗi khi xem lời giải.</small>}
 {last&&<Link className="roadStep" to={'/toeic?run='+last.id}>Xem kết quả và câu cần ôn →</Link>}
 {u.code==='D'&&previous.length>0&&<details><summary>So sánh các lần đánh giá</summary>{previous.map((a,i)=><p key={a.id}>Lần {previous.length-i} · {new Date(a.finished).toLocaleDateString('vi-VN')} · {score(a).correct}/40</p>)}</details>}
 {error&&<p role="alert">Không mở được bài. Hãy kiểm tra bộ nhớ thiết bị.</p>}
 {last&&!passed(u)&&<Link to="/toeic?part=errors">Ôn các câu sai →</Link>}
 {done(u)&&after&&<button className="primary" onClick={()=>link(after)}>Học bài tiếp theo <ArrowRight size={17}/></button>}
 {completed===units.length&&<p>Bạn đã hoàn thành khóa học. Hãy tiếp tục ôn theo lịch và luyện đề.</p>}
 </article>
 <h2>Lộ trình</h2>
 <p>Học hết từ và đạt ít nhất 80% để hoàn thành bài. Đề đánh giá và thi thử tính theo lần nộp. Số bài cũ được giữ nguyên.</p>
 {[...new Set(units.map(l=>l.stage))].map(stage=>{
 const list=units.filter(l=>l.stage===stage)
 const count=list.filter(done).length
 return <details key={stage+u.id} open={u.stage===stage}><summary>{stage} · {count}/{list.length}
 <progress aria-label={'Tiến độ '+stage} max={list.length} value={count}/></summary>
 {list.map(l=><button key={l.id} aria-current={l===u?'step':undefined} onClick={()=>link(l)}>
 <span>{done(l)?<CheckCircle2 aria-label="Đã đạt" size={19}/>:l.code??l.order}</span>
 <span>{l.title}<small>{done(l)?'Đã đạt':active(l)||l.words.some(w=>states.has('items:'+w))||history(l).length?'Đang học':'Chưa học'} · {l.questions.length} câu</small></span><ChevronRight size={15}/></button>)}
 {stage!==diagnostic.stage&&<button className="readingPlan" onClick={()=>link(diagnostic)}>Đánh giá lại sau chặng · 40 câu →</button>}
 </details>
 })}
 <Link to="/on-tap"><BookOpen size={17}/>Ôn theo lịch</Link>
 </section>
}
