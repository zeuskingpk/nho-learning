import {DomMeal,DomReply,DomStudy} from './Dom'
import {native,study,useStudyBack} from './native'
import {Flip} from './Flip'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Volume2,X,ArrowRight,ArrowLeft,Check,CircleCheck} from 'lucide-react'
import type {Entry} from './schema'
import {appendEvent} from './db'
import {type Progress,distanceOrder,grade,shuffled} from './practice'
import {Formula} from './Decks'
import {Steps} from './Review'
import {Favorite} from './Favorite'

export type Unit={id:string,word:string,group:string,subject:string,state?:Progress,e:Extract<Entry,{kind:'items'|'points'|'cards'}>}
export type Run={extra?:boolean,ordered?:boolean,selected:Unit[],all:Unit[],mode:string,learning:boolean,repair:boolean}
type Task=Unit&{stage:number,retry:boolean}
type Prompt={title:string,hint:string,answer:string,explain:string,choices?:string[],correct?:number,speak?:string,tiles?:string[],manual?:boolean}
function prompt(t:Task,run:Run):Prompt{
 const e=t.e
 if(e.kind==='cards'){
  const c=e.data,cloze=c.type==='cloze'
  return {title:cloze?c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'[…]'):c.front,hint:t.subject,
    answer:cloze?c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'$1'):c.back,explain:cloze?c.back:'',manual:true}
 }
 if(e.kind==='points'){
  const p=e.data
  const ex=p.exercises[(t.state?.attempts??0)%p.exercises.length]
  if(!ex)return {title:p.title_vi,hint:'Ngữ pháp',answer:p.rule_vi,explain:p.formula,manual:true}
  return {title:ex.stem,hint:'Chọn đáp án đúng',answer:ex.options[ex.answer],choices:Object.values(ex.options),correct:'ABCD'.indexOf(ex.answer),explain:ex.explanation_vi}
 }
 const v=e.data
 const explain=v.word+' · '+v.ipa+' · '+v.meaning_vi+'\n'+v.example_en+'\n'+v.example_vi
 const mode=t.stage>=0?['Làm quen','Nghĩa','Chính tả','Sở hữu'][t.stage]:
   run.mode==='Trộn'?shuffled(['Nghĩa','Ngữ cảnh','Chính tả','Sở hữu'])[0]:run.mode
 if(mode==='Làm quen')return {title:v.word,hint:v.pos+' · '+v.ipa,answer:v.meaning_vi,explain:v.example_en+'\n'+v.example_vi,speak:v.word}
 if(mode==='Nghĩa'){
  const others=Array.from(new Set(run.all.flatMap(u=>u.e.kind==='items'&&u.e.data.meaning_vi!==v.meaning_vi?[u.e.data.meaning_vi]:[])))
  const choices=shuffled([v.meaning_vi,...shuffled(others).slice(0,3)])
  return {title:v.word,hint:choices.length===1?'Tự nhớ nghĩa của từ':'Chọn nghĩa phù hợp',answer:v.meaning_vi,choices:choices.length>1?choices:undefined,correct:choices.indexOf(v.meaning_vi),manual:choices.length===1,explain,speak:v.word}
 }
 if(mode==='Gõ nguyên câu')return {title:v.example_vi,hint:'Gõ câu tiếng Anh theo mẫu đã học',answer:v.example_en,explain}
 if(mode==='Nghe cả câu')return {title:'Nghe và gõ lại câu',hint:mode,answer:v.example_en,speak:v.example_en,explain}
 if(mode==='Sắp xếp từ')return {title:v.example_vi,hint:'Chạm từng từ theo thứ tự đúng',answer:v.example_en,tiles:shuffled(v.example_en.trim().split(/\s+/)),explain}
 if(mode==='Chính tả')return {title:'Nghe và gõ lại từ',hint:mode,answer:v.word,speak:v.word,explain}
 if(mode==='Ngữ cảnh'){
  const escaped=v.word.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&')
  const sentence=v.example_en.replace(new RegExp('(?<![a-z])'+escaped+'(?![a-z])','gi'),'_____')
  if(sentence!==v.example_en&&/[A-Za-z]/.test(sentence))return {title:sentence,hint:'Điền từ còn thiếu · '+v.meaning_vi,answer:v.word,explain}
  const base=v.word.match(/[A-Za-z]+/g)?.filter(w=>w.length>=3).map(w=>w.toLowerCase().slice(0,4))??[]
  const terms=v.example_en.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)??[]
  const blank=terms.find(w=>base.some(b=>w.toLowerCase().startsWith(b)))??[...terms].sort((a,b)=>b.length-a.length)[0]
  if(blank)return {title:v.example_en.replace(blank,'_____'),hint:'Điền theo câu mẫu · '+v.example_vi,answer:blank,explain}
 }
 return {title:v.meaning_vi,hint:'Gõ từ tiếng Anh',answer:v.word,explain}
}
export function Session({run,exit,course,onQueue,lesson,guide}:{guide?:React.ReactNode,lesson?:string,onQueue?:(ids:string[])=>void,run:Run,exit:()=>void,course?:boolean}){
 useStudyBack(exit)
 const [initial]=useState(()=>{const tasks=run.selected.map(u=>({...u,stage:run.learning&&u.e.kind==='items'?u.state?.level??0:-1,retry:false}))
  return run.ordered?{result:tasks,relaxed:0}:distanceOrder(tasks)
 })
 const [queue,setQueue]=useState<Task[]>(initial.result)
 useLayoutEffect(()=>{onQueue?.(queue.map(t=>t.id))},[queue])
 const [total,setTotal]=useState(initial.result.reduce((n,t)=>n+(t.stage<0?1:4-t.stage),0))
 const [relaxed,relax]=useState(initial.relaxed>0)
 const history=useRef<Task[]>([])
 const [stats,setStats]=useState({ok:0,wrong:0,skip:0})
 const current=queue[0]
 const done=history.current.length
 function advance(outcome:'ok'|'wrong'|'skip'){
  const next=queue.slice(1)
  history.current.push(current)
  if(current.stage!==0||outcome==='skip')setStats(s=>({...s,[outcome]:s[outcome]+1}))
  const retry=outcome==='wrong'&&!current.retry
  const promote=outcome==='ok'&&current.stage>=0&&current.stage<3
  if(retry||promote){
   next.push({...current,retry,stage:promote?current.stage+1:current.stage})
   if(retry)setTotal(n=>n+1)
  }else if(current.stage>=0)setTotal(n=>n-(3-current.stage))
  const prev=history.current.slice(-3)
  let index=next.findIndex(t=>prev.every(h=>h.word!==t.word&&(!h.group||h.group!==t.group)))
  if(index<0&&next.length){
   relax(true)
   index=next.findIndex(t=>prev.every(h=>h.word!==t.word))
   if(index<0)index=next.findIndex(t=>t.word!==current.word)
  }
  if(index>0)next.unshift(...next.splice(index,1))
  setQueue(next)
 }
 useEffect(()=>{
  window.scrollTo(0,0)
  document.body.classList.add('studying')
  return ()=>{document.body.classList.remove('studying');window.speechSynthesis?.cancel()}
 },[])
 useLayoutEffect(()=>{if(!current)window.scrollTo(0,0)},[current])
 return <section className="session">
 {lesson&&<small>{lesson}</small>}
 {guide&&current&&<details className="sessionGuide"><summary>Mẫu câu và cách dùng</summary>{guide}</details>}
 <div className="row"><strong>{run.learning?'Học mới':run.repair?'Ôn từ khó':'Ôn tập'} · {current?done+1:done}/{total}</strong>{current&&<button onClick={exit}><X size={18}/>Kết thúc</button>}</div>
 <progress aria-label="Tiến độ lượt học" value={done} max={total}/>
 {current&&current.stage>=0&&<Steps stage={current.stage}/>}
 {current?<Question key={done} task={current} run={run} advance={advance}/>:<div className="studybox sessionEnd">
 <CircleCheck size={40}/><h2 role="status">Đã hoàn thành lượt học</h2>
 <DomMeal correct={stats.ok} total={stats.ok+stats.wrong+stats.skip}/>
 <div className="summaryCounts"><div><strong>{stats.ok}</strong><small>Lượt đúng</small></div><div><strong>{stats.wrong}</strong><small>Lượt sai</small></div><div><strong>{stats.skip}</strong><small>Bỏ qua</small></div></div>
 <button className="primary" onClick={exit}>{course?'Về lộ trình':'Về Ôn tập'}</button></div>}
 {current&&relaxed&&<small>Ít mục khác nhau nên khoảng cách giữa hai lần gặp lại có thể ngắn hơn 3 câu.</small>}
 </section>
}
function Question({task:t,run,advance}:{task:Task,run:Run,advance:(outcome:'ok'|'wrong'|'skip')=>void}){
 const [q]=useState(()=>prompt(t,run))
 const [answer,type]=useState('')
 const [picked,pick]=useState<number[]>([])
 const [selected,select]=useState(-1)
 const [shown,show]=useState(false)
 const [result,set]=useState<ReturnType<typeof grade>>()
 const [audio,fallback]=useState(false)
 const [error,warn]=useState(false)
 const lock=useRef(false)
 const input=useRef<HTMLInputElement>(null)
 const feedback=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  if(!shown&&!result)return
  if(result)input.current?.blur()
  const box=feedback.current
  if(!box)return
  const top=box.getBoundingClientRect().top
  const bottom=box.parentElement!.getBoundingClientRect().bottom
  const height=window.visualViewport?.height??window.innerHeight
  if(top<0)window.scrollBy(0,top-12)
  else if(bottom>height)window.scrollBy(0,Math.min(top-12,bottom-height+8))
 },[shown,result])
 const start=useRef<{x:number,y:number}|undefined>(undefined)
 const learn=t.stage===0
 const typed=!learn&&!q.manual&&!q.choices
 const card=t.e.kind==='cards'?t.e.data:undefined
 const vocab=t.e.kind==='items'&&!learn?t.e.data:undefined
 const concise=vocab&&(q.answer===vocab.word||q.answer===vocab.meaning_vi)
 const solution=concise?vocab.word+' · '+vocab.ipa+' · '+vocab.meaning_vi:q.answer
 const explanation=concise?vocab.example_en+'\n'+vocab.example_vi:q.explain
 function speak(){
  if(native&&q.speak){
   study.speak({text:q.speak}).catch(()=>fallback(true))
   return
  }
  if(!q.speak||!window.speechSynthesis)return fallback(true)
  const voice=new SpeechSynthesisUtterance(q.speak)
  voice.lang='en-US'
  voice.rate=.9
  voice.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fallback(true)}
  speechSynthesis.cancel()
  speechSynthesis.speak(voice)
 }
 useEffect(()=>{
  window.scrollTo(0,0)
  if(typed&&q.speak)speak()
  return ()=>{
   if(native)void study.silence().catch(()=>{})
   else window.speechSynthesis?.cancel()
  }
 },[])
 async function submit(ok?:boolean,index?:number){
  if(result||lock.current)return
  if(ok===undefined&&!answer.trim())return
  lock.current=true
  const score=ok===undefined?grade(answer,q.answer):ok?'correct':'wrong'
  try{
   if(!run.extra)await appendEvent(t.id,learn?'learn':'review',{stage:t.stage,quality:score==='correct'?4:1,subject:t.subject,repair:run.repair})
   if(learn){advance('ok');return}
   if(index!==undefined)select(index)
   set(score)
  }catch{warn(true);lock.current=false}
 }
 function next(){
  if(result)advance(result==='correct'?'ok':'wrong')
  else if(learn){if(shown)submit(true);else show(true)}
  else if(q.manual&&!shown)show(true)
  else if(typed)submit()
 }
 useLayoutEffect(()=>{
  function key(e:KeyboardEvent){
   if(typed&&!result&&e.key.length===1&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.isComposing&&e.target===document.body){
    e.preventDefault();input.current?.focus();type(v=>v+e.key);return
   }
   if(e.repeat||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return
   if(e.key==='Enter'){
    if(e.target instanceof HTMLButtonElement&&!e.target.disabled)return
    e.preventDefault();next();return
   }
   if(result)return
   if(q.choices){
    const i='abcd'.indexOf(e.key.toLowerCase())
    const n=i>=0?i:'1234'.indexOf(e.key)
    if(n>=0&&n<q.choices.length){e.preventDefault();submit(n===q.correct,n)}
   }
   if(q.manual&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();submit(e.key==='ArrowRight')
   }
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 return <div className="studybox question" onTouchStart={e=>{start.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}}
 onTouchEnd={e=>{
  const s=start.current
  if(!s||!q.manual||result)return
  const dx=e.changedTouches[0].clientX-s.x,dy=e.changedTouches[0].clientY-s.y
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)submit(dx>0)
 }}>
 <div className="row">{learn&&<DomStudy shown={shown}/>}<small>{t.stage>=0?'L'+t.stage+' · ':''}{q.hint}</small>
 <div className="questionTools"><Favorite id={t.id}/>{!result&&<button onClick={()=>{if(!lock.current)advance('skip')}}>Bỏ qua</button>}</div></div>
 {learn||q.manual&&!result?<Flip open={shown} turn={show} front={<b>{q.title}</b>} back={<><b>{solution}</b>{card?.type==='formula'&&<Formula value={card.latex}/>}{[explanation,card?.conditions,card?.example].filter(Boolean).join('\n')}</>}/>:<h2>{q.title}</h2>}
 {q.speak&&<button className="sound" onClick={()=>{speak();if(!result)input.current?.focus()}}><Volume2 size={20}/>{typed?'Nghe lại':'Phát âm'}</button>}
 {audio&&<p>Thiết bị chưa phát được giọng Anh. {typed&&t.e.kind==='items'?(q.answer===t.e.data.word?t.e.data.meaning_vi:t.e.data.example_vi):''}</p>}
 {q.choices&&<div className="answers">{q.choices.map((c,i)=><button key={i} disabled={!!result} className={result?i===q.correct?'right':selected===i?'wrong':'':''} onClick={()=>submit(i===q.correct,i)}><b>{'ABCD'[i]}</b><span>{c}</span>{result&&(i===q.correct?<Check size={19}/>:selected===i?<X size={19}/>:null)}</button>)}</div>}
 {typed&&<>
 {q.tiles&&<div className="chips">{q.tiles.map((s,i)=><button key={i} disabled={!!result||picked.includes(i)} onClick={()=>{pick([...picked,i]);type((answer+' '+s).trim())}}>{s}</button>)}<button disabled={!!result} onClick={()=>{pick([]);type('')}}>Làm lại</button></div>}
 <input ref={input} autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} aria-label="Câu trả lời" placeholder="Gõ câu trả lời…" value={answer} readOnly={!!result} onChange={e=>{type(e.target.value);if(q.tiles)pick([])}}/>
 {!result&&<button className="primary" disabled={!answer.trim()} onClick={()=>submit()}>Kiểm tra</button>}</>}
 {result&&<div ref={feedback} className="feedback" data-result={result} role="status">
 <DomReply right={result==='correct'} hard={t.retry}/>
 {result&&<strong>{result==='correct'?'Chính xác!':result==='typo'?'Gần đúng · kiểm tra lại chính tả':'Chưa đúng'}</strong>}
 {card?.type==='formula'&&<Formula value={card.latex}/>}
 {card?.type==='code'?<pre>{solution}</pre>:<p>{solution}</p>}
 <small>{[explanation,card?.conditions,card?.example].filter(Boolean).join('\n')}</small>
 </div>}
 {q.manual&&!result&&<><small>Vuốt trái hoặc nhấn ← nếu chưa nhớ.<br/>Vuốt phải hoặc nhấn → nếu đã nhớ.</small>
 {shown&&<div className="ratings"><button className="outline" onClick={()=>submit(false)}><ArrowLeft/>Chưa nhớ</button><button className="primary" onClick={()=>submit(true)}>Đã nhớ<ArrowRight/></button></div>}</>}
 {error&&<p role="alert">Chưa lưu được. Vui lòng thử lại.</p>}
 {(result||learn&&shown)&&<button className="primary" onClick={next}>{learn?'Đã làm quen':'Tiếp tục'}<ArrowRight size={18}/></button>}
 </div>
}
