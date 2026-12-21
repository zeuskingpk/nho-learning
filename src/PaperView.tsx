import {DomMeal,DomReply} from './Dom'
import {Evidence,ReadingResults} from './ReadingResults'
import {appendEvent} from './db'
import {clues,notes} from './curriculum'
import {useStudyBack} from './native'
import {Fragment,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Check,Clock3,Flag,X,Grid2X2} from 'lucide-react'
import {reasons,type TestAction} from './schema'
import {Favorite} from './Favorite'
import type {Store} from './db'
import {command,letters,saveWord,score,type Attempt,type Mistake} from './testsEngine'

export function Reason({m}:{m:Mistake}){
 const [failed,fail]=useState(false)
 return <div className="why"><small>Vì sao bạn sai?</small><div className="chips">{reasons.filter(r=>r!=='Nghe không kịp').map(r=>
  <button key={r} aria-pressed={m.reason===r} onClick={()=>command(m.attempt,{type:'reason',reason:r,index:m.index}).catch(()=>fail(true))}>{r==='Đọc sót'?'Hiểu sai ý / đọc sót':r}</button>
 )}</div>{failed&&<small role="alert">Không lưu được lý do.</small>}</div>
}
function time(ms:number){
 const s=Math.max(0,Math.ceil(ms/1000))
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}
function updatedFeedback(q:Attempt['questions'][number],store:Store){
 if(!/^path-(v|l|b)\d+-/.test(q.id))return
 const entry=store.entries.find(e=>e.kind==='questions'&&e.data.id===q.id)
 if(entry?.kind!=='questions')return
 const latest=entry.data
 if(latest.source!==q.source||latest.answer!==q.answer||latest.options[q.answer]!==q.options[q.answer]||
    latest.explanation_vi===q.explanation_vi||latest.audio_file!==q.audio_file)return
 return entry
}
export function PaperView({a,store,mistakes,exit}:{a:Attempt,store:Store,mistakes:Mistake[],exit:()=>void}){
 useStudyBack(exit)
 const [now,tick]=useState(Date.now)
 const [review,setReview]=useState(0)
 const [notice,tell]=useState('')
 const [error,warn]=useState('')
 const confirm=useRef<HTMLDialogElement>(null)
 const numbers=useRef<HTMLDivElement>(null)
 const gridToggle=useRef<HTMLButtonElement>(null)
 const content=useRef<HTMLDivElement>(null)
 const explanation=useRef<HTMLElement>(null)
 const [expanded,expand]=useState(false)
 const done=!!a.finished
 const exam=a.mode==='exam'
 const i=done?review:a.current
 const q=a.questions[i],chosen=a.choices[i]
 // Old attempts keep the original prompt, choices and score. Only refresh compatible explanations.
 const revised=updatedFeedback(q,store)
 const allowed=(j:number)=>j>=0&&j<a.questions.length
 const reading=q.part>=6&&q.context
 const choices=letters
 const show=done||!exam&&!!chosen
 const {answered,correct,total,percent}=score(a)
 const note=notes.get(q.id)
 const reported=store.events.some(e=>e.action==='reading-report'&&e.itemId===q.id)
 const m=mistakes.find(x=>x.attempt===a.id&&x.index===i)
 const flags=a.flags.filter(Boolean).length
 const words=Array.from(new Set([q.stem,...Object.values(q.options),reading?reading.text:''].join(' ').match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)??[]))
 const mode=exam?'Thi':a.mode==='repair'?'Sửa lỗi':a.testId==='course:r48'?'Học · Hiện đáp án sau mỗi câu':'Học'
 function send(c:TestAction){
  warn('')
  return command(a.id,c).catch(()=>warn('Chưa lưu được thao tác. Vui lòng thử lại.'))
 }
 function closeGrid(){
  if(numbers.current?.contains(document.activeElement))gridToggle.current?.focus({preventScroll:true})
  expand(false)
 }
 function move(index:number){
  if(index<0||index>=total||!allowed(index))return
  closeGrid()
  if(done)setReview(index)
  else send({type:'move',index})
 }
 useLayoutEffect(()=>{
  document.body.classList.add('studying')
  const id=setInterval(()=>tick(Date.now()),500)
  return ()=>{document.body.classList.remove('studying');clearInterval(id)}
 },[])
 useLayoutEffect(()=>{
  content.current?.scrollTo(0,0);tell('')
  if(done&&i>0)content.current?.querySelector('.questionLayout')?.scrollIntoView({block:'start'})
  if(done)confirm.current?.close()
  closeGrid()
 },[i,done])
 useLayoutEffect(()=>{
  if(!expanded)return
  const strip=numbers.current,button=strip?.querySelector('[aria-current="step"]') as HTMLElement|undefined
  if(strip&&button){
   strip.scrollTop=button.offsetTop-(strip.clientHeight-button.clientHeight)/2
   button.focus({preventScroll:true})
  }
 },[i,expanded])
 useLayoutEffect(()=>{
  if(!show||done||expanded||reading&&window.innerWidth>900)return
  const panel=content.current,feedback=explanation.current
  if(!panel||!feedback)return
  const bounds=panel.getBoundingClientRect(),box=feedback.getBoundingClientRect()
  const delta=Math.min(box.top-bounds.top-8,box.bottom-bounds.bottom+12)
  if(delta>0)panel.scrollTop+=delta
 },[show,done,i,expanded])
 useLayoutEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||document.querySelector('dialog[open]'))return
   if(e.key==='Escape'&&expanded){closeGrid();return}
   if(e.key==='ArrowRight')move(i+1)
   if(e.key==='ArrowLeft')move(i-1)
   const index=/^[1-4]$/.test(e.key)?Number(e.key)-1:letters.findIndex(l=>l===e.key.toUpperCase())
   if(index>=0&&index<choices.length&&!show){e.preventDefault();send({type:'pick',index:i,choice:letters[index]})}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 const clock=done?a.finished-a.started:exam?a.end-now:now-a.started
 async function word(w:string){
  try{
   const added=await saveWord(w,q,store.entries)
   tell(added?'Đã thêm “'+w+'” vào bộ Từ lạ trong đề.':'“'+w+'” đã có trong bộ thẻ.')
  }catch{warn('Không lưu được thẻ.')}
 }
 return <section className={'paper'+(reading?' reading':'')}>
 <div className="paperbody" ref={content}>
 <div className="row paperhead"><strong>{a.title} · {mode}</strong><button onClick={exit}><X size={18}/>{done?'Về danh sách':'Lưu và thoát'}</button></div>
 {done&&<div className="result">
 <small>{exam&&a.finished>=a.end?'Hết giờ · Đã tự nộp':'Kết quả · '+a.title}</small>
 <h2>{correct}/{total} câu đúng · {percent}%</h2>
 <small>{answered-correct} sai · {total-answered} bỏ trống · {time(clock)} phút:giây</small>
 <DomMeal key={a.id} correct={correct} total={total}/>
 <ReadingResults a={a}/>
 </div>}
 {error&&<p role="alert">{error}</p>}
 <div className="questionLayout">
 {reading&&<Evidence key={q.id} q={q} show={show}/>}
 <article className="sheet">
 <div className="row"><strong>Câu {i+1} / {total}</strong>
 {(!exam||done)&&<Favorite id={'questions:'+q.id}/>}
 {!done?<button className="bookmark" aria-pressed={a.flags[i]} onClick={()=>send({type:'flag',index:i,value:!a.flags[i]})}><Flag size={18}/>{a.flags[i]?'Đã đánh dấu':'Đánh dấu'}</button>:a.flags[i]&&<small>Đã đánh dấu</small>}</div>
 <h2>{exam&&!done?q.stem:q.stem.split(/([A-Za-z]+(?:['’-][A-Za-z]+)*[.,?!]?)/g).map((s,n)=>n%2?
  <button className="term" key={n} aria-label={'Lưu từ '+s} title="Thêm vào bộ Từ lạ trong đề" onClick={()=>word(s.replace(/[.,?!]$/,''))}>{s}</button>:s)}</h2>
 {notice&&<small className="savedTerm" role="status">{notice}</small>}
 <div className={choices.every(l=>q.options[l]===l)?'answers letterChoices':'answers'}>{choices.map(l=><button key={l} aria-pressed={chosen===l} disabled={show}
   className={show&&l===q.answer?'right':show&&l===chosen?'wrong':chosen===l?'picked':''}
   onClick={()=>send({type:'pick',index:i,choice:l})}><b>{l}</b>{q.options[l]!==l&&<span>{q.options[l]}</span>}{show?l===q.answer?<Check size={18} aria-label="Đáp án đúng"/>:chosen===l?<X size={18} aria-label="Bạn chọn sai"/>:null:chosen===l&&<Check size={17}/>}</button>)}</div>
 {show&&<section ref={explanation} className="explain" role="status">
 {!done&&<DomReply right={chosen===q.answer} hard={!!m}/>}
 <strong>{!chosen?'Chưa trả lời':chosen===q.answer?'Chính xác!':'Chưa đúng'} · Đáp án {q.answer}</strong>
  {revised&&revised.kind==='questions'?<>
 {revised.data.stem!==q.stem&&<small>Đề cũ được giữ nguyên điểm. Câu đã được làm rõ ở phiên bản mới.</small>}
 <p>{revised.data.explanation_vi}</p>
 </>:<p>{q.explanation_vi}</p>}
 {reading&&clues(q).length>0&&<button className="outline toEvidence" onClick={()=>{
  content.current?.querySelector('.passage mark')?.scrollIntoView({block:'center'})
 }}>Xem bằng chứng trong bài ↑</button>}
 {note&&note.stem===q.stem&&<p><b>Bẫy dễ nhầm</b> · {note.trap_vi}</p>}
 {m&&<Reason m={m}/>}
 <button className="outline" disabled={reported} onClick={()=>appendEvent(q.id,'reading-report').catch(()=>warn('Chưa lưu được báo cáo.'))}>{reported?'Đã lưu trong Sổ lỗi':'Báo câu hỏi có vấn đề'}</button>
 </section>}
 {(!exam||done)&&<details key={q.id}><summary>Từ lạ · Chạm từ để tạo thẻ</summary>
 <small>Nếu chưa có nghĩa trong kho, thẻ sẽ lưu ngữ cảnh và lời giải để bạn bổ sung sau.</small>
 <div className="chips">{words.map(w=><button key={w} onClick={()=>word(w)}>{w}</button>)}</div>
 </details>}
 </article></div>
 </div>
 <div className="paperfoot">
 <div ref={numbers} id="question-grid" hidden={!expanded} className="numbers">{a.questions.map((item,j)=><Fragment key={j}>{(j===0||a.questions[j-1].part!==item.part)&&<strong>Part {item.part}</strong>}<button disabled={!allowed(j)} aria-label={'Câu '+(j+1)+(a.flags[j]?' đánh dấu':'')+(a.choices[j]?' đã làm':'')} aria-current={i===j?'step':undefined}
   className={done?a.choices[j]===item.answer?'good':'bad':a.choices[j]?'filled':''} onClick={()=>move(j)}>{j+1}{a.flags[j]&&<Flag size={12}/>}</button></Fragment>)}</div>
 <div className="papercontrols">
 <button ref={gridToggle} className="gridToggle" aria-expanded={expanded} aria-controls="question-grid" aria-label={'Bảng câu hỏi · '+answered+'/'+total+' đã làm'} onClick={()=>expand(!expanded)}>
 <Grid2X2 size={18}/><span>{answered}/{total}<span className="wideLabel"> đã làm</span></span>
 </button>
 <span className="clock"><Clock3 size={17}/>{time(clock)}</span>
 <button aria-label="Trước" disabled={i===0||!allowed(i-1)} onClick={()=>move(i-1)}><ArrowLeft size={18}/><span className="wideLabel">Trước</span></button>
 <button aria-label="Sau" disabled={i===total-1||!allowed(i+1)} onClick={()=>move(i+1)}><span className="wideLabel">Sau</span><ArrowRight size={18}/></button>
 {done?<button className="primary" onClick={exit}>Hoàn tất</button>:<button className="primary" onClick={()=>confirm.current?.showModal()}>Nộp bài</button>}
 </div></div>
 <dialog ref={confirm} aria-labelledby="submit-title"><h2 id="submit-title">Nộp bài?</h2><p>Bạn còn {total-answered} câu trống và {flags} câu đánh dấu. Sau khi nộp bạn sẽ không thể thay đổi đáp án.</p>
 <div className="launch"><button className="outline" onClick={()=>confirm.current?.close()}>Quay lại</button>
 <button className="primary" onClick={()=>{confirm.current?.close();send({type:'finish'})}}>Xác nhận nộp</button></div></dialog>
 </section>
}
