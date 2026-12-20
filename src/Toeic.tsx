import {vietnamDate} from './daily'
import type {ScheduledError} from './testsEngine'
import {supplements} from './curriculum'
import {remember} from './bookmark'
import {useEffect,useRef,useState} from 'react'
import {Link,useSearchParams,useLocation,useNavigate} from 'react-router-dom'
import {ArrowRight,BookOpen,Clock3,Import,NotebookPen,Play,Search,X} from 'lucide-react'
import {type Store} from './db'
import {command,papers,score,type Attempt,type Paper,type Mistake} from './testsEngine'
import {PaperView,Reason} from './PaperView'
import './toeic.css'

export type Tests={scheduled:ScheduledError[],attempts:Attempt[],mistakes:Mistake[]}
export const modes={practice:'Học',exam:'Thi',repair:'Sửa lỗi'}
export function resumeLink(id:string){return '/toeic?run='+encodeURIComponent(id)}
export function Toeic({store,tests,upload}:{store:Store,tests:Tests,upload:()=>void}){
 const [params,set]=useSearchParams()
 const navigate=useNavigate()
 const fromProgress=useLocation().state?.fromProgress===true
 const runId=params.get('run')
 const {attempts,mistakes,scheduled}=tests
 const due=scheduled.filter(s=>s.due<=vietnamDate(new Date()))
 const flagged=new Set(store.events.filter(e=>e.action==='reading-report').map(e=>e.itemId))
 const reports=new Map([...attempts].reverse().flatMap(a=>a.questions.flatMap((q,i)=>flagged.has(q.id)&&(a.finished||a.mode!=='exam'&&a.choices[i])?[[q.id,{q,a,i}] as const]:[])))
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
 const questions=store.entries.flatMap(e=>e.kind==='questions'&&e.data.part>=5?[{...e.data,context:e.data.passage_id?contexts.get(e.data.passage_id):undefined}]:[]).sort((a,b)=>a.part-b.part||(a.passage_id||'').localeCompare(b.passage_id||'','en',{numeric:true})||a.id.localeCompare(b.id,'en',{numeric:true}))
 const requested=params.get('part')
 const part=requested&&/^(mini|errors|[5-7])$/.test(requested)?requested:questions.some(q=>q.part===5)?'5':String(questions[0]?.part??5)
 const names=['','Mô tả hình ảnh','Hỏi đáp','Hội thoại','Bài nói','Hoàn thành câu','Hoàn thành đoạn văn','Đọc hiểu']
 const title=part==='mini'?'Bài ngắn · Part 5':'Part '+part+' · '+names[Number(part)]
 const errors=part==='errors'
 const mini=part==='mini'
 const groups=papers(questions,mini,mini||errors?5:Number(part))
 const all=groups.map(p=>{
  const history=attempts.filter(a=>a.testId===p.testId)
  return {paper:p,open:history.find(a=>!a.finished),last:history.find(a=>a.finished)}
 })
 for(const a of attempts){
  if(!a.finished&&a.mode!=='repair'&&a.testId.startsWith(mini?'mini':'p'+part)&&!all.some(g=>g.paper.testId===a.testId))
   all.unshift({paper:a,open:a,last:undefined})
 }
 const matches=all.filter(({paper:p})=>[p.title,...p.questions.flatMap(q=>[q.stem,q.context?.text,q.topic,...q.skill_tags])].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 const views=[matches,matches.filter(g=>g.open),matches.filter(g=>g.last&&!g.open)]
 const menu=[['mini','Bài ngắn',papers(questions,true).length],
 ...[5,6,7].map(n=>[String(n),'Part '+n,questions.filter(q=>q.part===n).length]),['errors','Sổ lỗi',mistakes.length]] as const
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
 if(active)return <PaperView key={active.id} a={active} store={store} mistakes={mistakes} exit={()=>active.testId.startsWith('course:')?navigate('/lo-trinh?bai='+active.testId.slice(7)):fromProgress?navigate(-1):set({part:active.mode==='repair'?'errors':active.testId.startsWith('mini')?'mini':String(active.questions[0].part)},{replace:true})}/>
 return <section className="toeic"><Link to="/lo-trinh">← Về lộ trình</Link>
 <div className="readingNav">
 <Link to="/lo-trinh?bai=r100">Đánh giá đầu vào</Link>
 <Link to="/lo-trinh?bai=r101">Ngữ pháp Part 5</Link>
 <Link to="/lo-trinh?bai=r111">Đọc Part 6</Link>
 <Link to="/lo-trinh?bai=r119">Đọc Part 7</Link>
 </div>
 <details className="mockPapers" open={requested==='full'}><summary>4 đề thi thử Reading · 100 câu · 75 phút</summary>
 {[...supplements.values()].filter(u=>u.code?.startsWith('T')).map(u=><Link key={u.id} to={'/lo-trinh?bai='+u.id}>{u.title} →</Link>)}</details>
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
 <section className="studyErrors"><h3>Ôn cách quãng · {due.length} câu đến hạn</h3>
 <small>Ôn sau 1, 3, 7 và 14 ngày. Ôn đúng trước hạn vẫn giữ lịch. Sai lại sẽ bắt đầu từ ngày mai.</small>
 {due.length>0&&!repair&&<button disabled={busy} className="primary" onClick={()=>launch({questions:due.slice(0,30).map(s=>s.question),testId:'repair-due',title:'Ôn đến hạn'},'repair')}>Ôn đến hạn · {Math.min(due.length,30)}</button>}
 {!!scheduled.length&&<details><summary>Lịch ôn · {scheduled.length} câu</summary>{scheduled.map(r=><p key={r.question.id}>{r.due.split('-').reverse().join('/')} · Lượt {r.step+1}/4 · {r.question.stem}</p>)}</details>}
 <details><summary>Câu đã báo có vấn đề · {reports.size}</summary>{[...reports.values()].map(({q,a,i})=><details key={q.id}><summary>{a.title} · Câu {i+1}</summary>
 <small>{q.id}</small>{q.context&&<p style={{whiteSpace:'pre-wrap'}}>{q.context.text}</p>}<b>{q.stem}</b>
 {Object.entries(q.options).map(([l,opt])=><div key={l}>{l}. {opt}</div>)}
 <p>Đáp án {q.answer} · {q.explanation_vi}</p></details>)}</details></section>
 {mistakes.map(m=><article key={m.question.id}><strong>{m.question.stem}</strong><p>{m.choice?'Bạn chọn '+m.choice:'Chưa trả lời'} · Đáp án {m.question.answer}. {m.question.explanation_vi}</p><Reason m={m}/></article>)}
 </>:<>
 <div className="row"><h2>{title}</h2>
 {!!groups.length&&<button className="addGoal" onClick={upload}><Import size={17}/>Nhập học liệu</button>}</div>
 <div className="chips">{['Tất cả','Đang làm','Đã xong'].map((s,i)=><button key={s} aria-pressed={status===i} onClick={()=>filter(i)}>{s} <b>{views[i].length}</b></button>)}</div>
 <div className="searchbox"><Search size={18}/><input type="search" aria-label="Tìm bài" value={query} placeholder="Tìm tên bài, chủ đề hoặc câu hỏi" onChange={e=>find(e.target.value)}/></div>
 {!all.length?<div className="empty"><BookOpen size={36}/><h3>{'Chưa có học liệu '+(mini?'Part 5':'Part '+part)}</h3><small>{'Nhập tệp nho.toeic.v1 để bắt đầu.'}</small><button className="primary" onClick={upload}><Import size={18}/>Nhập học liệu</button></div>:
 !views[status].length?<p>Không có bài phù hợp với bộ lọc.</p>:
 <div className="papers">{views[status].map(({paper:p,open,last})=><article key={p.testId}>
 <div className="row"><span className="tile"><NotebookPen/></span><small>{open?'Đang làm':last?'Đã xong':'Chưa làm'}</small></div>
 <h3>{p.title}</h3>
 <small>{p.questions.length} câu · khoảng {Math.ceil(p.questions.length*(Number(part)>=6?1:1/3))} phút</small>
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
  launch(selected,mode,mode==='exam'?Number(new FormData(e.currentTarget).get('seconds')):0)
 }}>
 <div className="chips">{(['practice','exam'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>choose(m)}>{modes[m]}</button>)}</div>
 {mode==='practice'?<p>Xem lời giải ngay sau mỗi lựa chọn. Đáp án đã chọn sẽ được giữ nguyên.</p>:<>
 <p>Được đổi lựa chọn trước khi nộp. Đồng hồ vẫn chạy nếu rời bài. Hết giờ sẽ tự nộp.</p>
 <label>Thời gian cả bài (giây)<input type="number" name="seconds" min={1} max={7200} defaultValue={selected.questions.length*(Number(part)>=6?60:20)} required/></label></>}
 <button disabled={busy} className="primary"><Clock3 size={17}/>Vào bài · {selected.questions.length} câu</button>
 {error&&<p role="alert">{error}</p>}
 </form>}
 </dialog>
 </section>
}
