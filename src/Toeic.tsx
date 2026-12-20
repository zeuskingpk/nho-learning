import {remember} from './bookmark'
import {useEffect,useRef,useState} from 'react'
import {Link,useSearchParams,useLocation,useNavigate} from 'react-router-dom'
import {ArrowRight,BookOpen,Clock3,Import,NotebookPen,Play,Search,X} from 'lucide-react'
import {type Store} from './db'
import {command,papers,fullPapers,score,type Attempt,type Paper,type Mistake} from './testsEngine'
import {PaperView,Reason} from './PaperView'
import './toeic.css'
import {AudioFiles} from './Listening'

export type Tests={attempts:Attempt[],mistakes:Mistake[]}
export const modes={practice:'Luyện',exam:'Thi',repair:'Sửa lỗi'}
export function resumeLink(id:string){return '/toeic?run='+encodeURIComponent(id)}
export function Toeic({store,tests,upload}:{store:Store,tests:Tests,upload:()=>void}){
 const [params,set]=useSearchParams()
 const navigate=useNavigate()
 const fromProgress=useLocation().state?.fromProgress===true
 const runId=params.get('run')
 const {attempts,mistakes}=tests
 const active=attempts.find(a=>a.id===runId)
 useEffect(()=>{
  if(active?.testId.startsWith('course:'))remember({lesson:active.testId.slice(7)})
 },[active?.id,active?.finished])
 const [selected,select]=useState<Paper>()
 const [mode,choose]=useState<'practice'|'exam'>('practice')
 const [status,filter]=useState(0)
 const [query,find]=useState('')
 const [error,warn]=useState('')
 const [busy,lock]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const contexts=new Map(store.entries.flatMap(e=>e.kind==='passages'?[[e.data.id,e.data] as const]:[]))
 const questions=store.entries.flatMap(e=>e.kind==='questions'?[{...e.data,context:e.data.passage_id?contexts.get(e.data.passage_id):undefined}]:[]).sort((a,b)=>a.part-b.part||(a.passage_id||'').localeCompare(b.passage_id||'','en',{numeric:true})||a.id.localeCompare(b.id,'en',{numeric:true}))
 const requested=params.get('part')
 const part=requested&&/^(full|mini|errors|[1-7])$/.test(requested)?requested:questions.some(q=>q.part===5)?'5':String(questions[0]?.part??5)
 const full=part==='full'
 const complete=fullPapers(questions)
 const names=['','Mô tả hình ảnh','Hỏi đáp','Hội thoại','Bài nói','Hoàn thành câu','Hoàn thành đoạn văn','Đọc hiểu']
 const title=full?'Đề đầy đủ':part==='mini'?'Mini test · Part 5':'Part '+part+' · '+names[Number(part)]
 const errors=part==='errors'
 const mini=part==='mini'
 const groups=full?complete:papers(questions,mini,mini||errors?5:Number(part))
 const all=groups.map(p=>{
  const history=attempts.filter(a=>a.testId===p.testId)
  return {paper:p,open:history.find(a=>!a.finished),last:history.find(a=>a.finished)}
 })
 for(const a of attempts){
  if(!a.finished&&a.mode!=='repair'&&a.testId.startsWith(full?'full':mini?'mini':'p'+part)&&!all.some(g=>g.paper.testId===a.testId))
   all.unshift({paper:a,open:a,last:undefined})
 }
 const matches=all.filter(({paper:p})=>[p.title,...p.questions.flatMap(q=>[q.stem,q.context?.text,q.topic,...q.skill_tags])].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 const views=[matches,matches.filter(g=>g.open),matches.filter(g=>g.last&&!g.open)]
 const menu=[['full','Đề đầy đủ',complete.length],['mini','Mini test',papers(questions,true).length],
 ...Array.from({length:7},(_,i)=>[String(i+1),'Part '+(i+1),questions.filter(q=>q.part===i+1).length]),['errors','Sổ lỗi',mistakes.length]] as const
 const resume=attempts.find(a=>!a.finished)
 const repair=attempts.find(a=>a.mode==='repair'&&!a.finished)
 async function launch(p:Paper,m:Attempt['mode'],seconds=0){
  if(busy)return
  lock(true);warn('')
  const id=crypto.randomUUID()
  try{
   await command(id,{type:'start',testId:p.testId,title:p.title,questions:p.questions,mode:m,seconds})
   dialog.current?.close()
   set({run:id})
  }catch{warn('Không lưu được lượt làm bài. Kiểm tra bộ nhớ thiết bị.')}finally{lock(false)}
 }
 useEffect(()=>{
  window.scrollTo(0,0)
  const bar=document.querySelector('.parts'),selected=bar?.querySelector<HTMLElement>('[aria-pressed=true]')
  if(bar&&selected&&bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=selected.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-selected.offsetWidth)/2
 },[runId,part])
 if(active)return <PaperView key={active.id} a={active} store={store} mistakes={mistakes} exit={()=>active.testId.startsWith('course:')?navigate('/lo-trinh?bai='+active.testId.slice(7)):fromProgress?navigate(-1):set({part:active.mode==='repair'?'errors':active.testId.startsWith('mini')?'mini':active.testId.startsWith('full')?'full':String(active.questions[0].part)},{replace:true})}/>
 return <section className="toeic"><Link to="/lo-trinh">← Về lộ trình</Link>
 {error&&<p role="alert">{error}</p>}
 {resume&&<Link className="resume" to={resumeLink(resume.id)}><Play/><div>Tiếp tục bài đang làm<small>{resume.title} · {modes[resume.mode]} · {score(resume).answered}/{resume.questions.length} câu</small></div><ArrowRight/></Link>}
 <div className="catalog">
 <div className="parts">{menu.map(([id,name,n])=>{
  return <button key={id} data-part={id} aria-pressed={part===id} title={n?undefined:'Chưa có học liệu'} onClick={()=>{set({part:String(id)});filter(0);find('')}}>
  <span>{name}{!n&&id!=='errors'&&<small>Chưa có học liệu</small>}</span><b>{n}</b></button>
 })}</div>
 <div className="paperList">
 {errors?<><div className="row"><h2>Sổ lỗi · {mistakes.length}</h2>
 {repair?<Link className="outline" to={resumeLink(repair.id)}>Ôn tiếp</Link>:!!mistakes.length&&<button className="primary" disabled={busy} onClick={()=>launch({questions:mistakes.slice(0,30).map(m=>m.question),testId:'repair',title:'Ôn lỗi TOEIC'},'repair')}>Ôn ngay · {Math.min(30,mistakes.length)} câu</button>}</div>
 <p>{mistakes.length?'Chỉ câu trả lời đúng trong lượt ôn riêng mới rời sổ.':'Bạn chưa có lỗi TOEIC cần sửa.'}</p>
 {mistakes.map(m=><article key={m.question.id}><strong>{m.question.stem}</strong><p>{m.choice?'Bạn chọn '+m.choice:'Chưa trả lời'} · Đáp án {m.question.answer}. {m.question.explanation_vi}</p><Reason m={m}/></article>)}
 </>:<>
 <div className="row"><h2>{title}</h2>
 {!!groups.length&&<button className="addGoal" onClick={upload}><Import size={17}/>Nhập học liệu</button>}</div>
 <div className="chips">{['Tất cả','Đang làm','Đã xong'].map((s,i)=><button key={s} aria-pressed={status===i} onClick={()=>filter(i)}>{s} <b>{views[i].length}</b></button>)}</div>
 <div className="searchbox"><Search size={18}/><input type="search" aria-label="Tìm bài" value={query} placeholder="Tìm tên bài, chủ đề hoặc câu hỏi" onChange={e=>find(e.target.value)}/></div>
 {!all.length?<div className="empty"><BookOpen size={36}/><h3>{full?'Chưa đủ 200 câu':'Chưa có học liệu '+(mini?'Part 5':'Part '+part)}</h3><small>{full?'Cần lần lượt 6, 25, 39, 30, 30, 16 và 54 câu cho Part 1–7.':'Nhập tệp nho.toeic.v1 để bắt đầu.'}</small><button className="primary" onClick={upload}><Import size={18}/>Nhập học liệu</button></div>:
 !views[status].length?<p>Không có bài phù hợp với bộ lọc.</p>:
 <div className="papers">{views[status].map(({paper:p,open,last})=><article key={p.testId}>
 <div className="row"><span className="tile"><NotebookPen/></span><small>{open?'Đang làm':last?'Đã xong':'Chưa làm'}</small></div>
 <h3>{p.title}</h3>
 <small>{p.questions.length} câu · khoảng {full?120:Math.ceil(p.questions.length*(Number(part)>=6?1:.5))} phút</small>
 {last&&<Link to={resumeLink(last.id)}>Gần nhất · {score(last).correct}/{last.questions.length} đúng <ArrowRight size={16}/></Link>}
 {open?<Link className="primary" to={resumeLink(open.id)}>Tiếp tục · {score(open).answered}/{open.questions.length}</Link>:
 <button className="primary" onClick={()=>{select(p);choose('practice');dialog.current?.showModal()}}>{last?'Làm lại':'Bắt đầu'} <ArrowRight size={17}/></button>}
 </article>)}</div>}
 </>}
 </div></div>
 <dialog ref={dialog} aria-labelledby="start-test">
 <div className="row"><h2 id="start-test">{selected?.title}</h2><button aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button></div>
 {selected&&<form key={selected.testId} onSubmit={e=>{
  e.preventDefault()
  launch(selected,mode,mode==='exam'?full?7200:Number(new FormData(e.currentTarget).get('seconds')):0)
 }}>
 <div className="chips">{(['practice','exam'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>choose(m)}>{modes[m]}</button>)}</div>
 {mode==='practice'?<p>Xem lời giải ngay sau mỗi lựa chọn. Đáp án đã chọn sẽ được giữ nguyên.</p>:<>
 <p>Được đổi lựa chọn trước khi nộp. Đồng hồ vẫn chạy nếu rời bài. Hết giờ sẽ tự nộp.</p>
 {full?<p>Nghe 45 phút, sau đó tự chuyển sang Đọc 75 phút. Mỗi bản ghi chỉ phát một lần, kể cả khi thoát bài.</p>:<label>Thời gian cả bài (giây)<input type="number" name="seconds" min={1} max={7200} defaultValue={selected.questions.length*(Number(part)>=6?60:30)} required/></label>}</>}
 {selected.questions.some(q=>q.part<=4)&&<AudioFiles questions={selected.questions}/>}
 <button disabled={busy} className="primary"><Clock3 size={17}/>Vào bài · {selected.questions.length} câu</button>
 {error&&<p role="alert">{error}</p>}
 </form>}
 </dialog>
 </section>
}
