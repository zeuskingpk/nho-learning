import {useMemo,useState,useEffect} from 'react'
import {useSearchParams} from 'react-router-dom'
import {BookOpen,Check,Clock3,Import,Play} from 'lucide-react'
import {db,vietnamDate,type Store} from './db'
import {key} from './import'
import {progress,shuffled} from './practice'
import {stages} from './courseProgress'
import {Session,type Run,type Unit} from './Session'
import './review.css'

function Limit({subject,value}:{subject:string,value:number}){
 const [n,set]=useState(String(value))
 const [error,warn]=useState(false)
 return <form className="limit" onSubmit={async e=>{
  e.preventDefault()
  try{await db.meta.put({id:'limit:'+subject,value:n});warn(false)}catch{warn(true)}
 }}>
  <label>{subject}<input type="number" required min="0" max="500" value={n} onChange={e=>set(e.target.value)}/></label>
  <button className="outline" disabled={n===String(value)}>Lưu</button>
  {error&&<small role="alert">Không lưu được hạn mức.</small>}
 </form>
}
export function Review({store,upload}:{store:Store,upload:()=>void}){
 const [params,setParams]=useSearchParams()
 const [run,start]=useState<Run>()
 const [scope,setScope]=useState<string[]>([])
 useEffect(()=>{setScope([])},[params.get('tab')])
 const [mode,choose]=useState('Trộn')
 const [count,size]=useState(10)
 const [today,setToday]=useState(()=>vietnamDate(new Date()))
 useEffect(()=>{const timer=setInterval(()=>setToday(vietnamDate(new Date())),15000);return()=>clearInterval(timer)},[])
 const states=useMemo(()=>progress(store.events,today),[store.events,today])
 const all:Unit[]=[]
 for(const e of store.entries){
  if(e.kind!=='cards'&&e.kind!=='items'&&e.kind!=='points')continue
  const deck=e.kind==='cards'?store.decks.find(d=>d.id===e.deck):undefined
  const subject=deck?.subject??(e.kind==='items'?'Từ vựng':'Ngữ pháp')
  const id=key(e)
  all.push({e,id,subject,state:states.get(id),word:e.kind==='items'?e.data.word.trim().toLowerCase():id,
   group:e.kind==='items'?e.data.tags.topic[0]??'':e.kind==='cards'?e.deck+':'+(e.data.chapter||''):id})
 }
 const tabs=[
  {id:'vocab',name:'Từ vựng',list:all.filter(u=>u.e.kind==='items')},
  {id:'grammar',name:'Ngữ pháp',list:all.filter(u=>u.e.kind==='points')},
  {id:'hard',name:'Từ khó',list:all.filter(u=>u.state?.hard)},
  ...Array.from(new Set(store.decks.map(d=>d.subject))).map(name=>({id:'s:'+name,name,list:all.filter(u=>u.e.kind==='cards'&&u.subject===name)})),
  {id:'all',name:'Tất cả',list:all}
 ]
 const tab=tabs.find(t=>t.id===params.get('tab'))??tabs.find(t=>t.list.length)??tabs[0]
 const hard=tab.id==='hard'
 const vocab=tab.id==='vocab'
 const decks=store.decks.filter(d=>tab.list.some(u=>u.e.kind==='cards'&&u.e.deck===d.id))
 const list=tab.list.filter(u=>!decks.some(d=>scope.includes(d.id))||u.e.kind==='cards'&&scope.includes(u.e.deck))
 const limits=(s:string)=>store.limits.find(l=>l.subject===s)?.value??10
 const used=new Map<string,number>()
 for(const p of states.values())if(p.first===today)used.set(p.subject,(used.get(p.subject)??0)+1)
 const allowed=(units:Unit[])=>{
  const n=new Map(used)
  return units.filter(u=>{
   if(u.state)return true
   const v=n.get(u.subject)??0
   n.set(u.subject,v+1)
   return v<limits(u.subject)
  })
 }
 const due=list.filter(u=>u.state?.schedule&&u.state.schedule.due<=today)
 const fresh=list.filter(u=>!u.state||u.e.kind==='items'&&u.state.level<4)
 const eligible=allowed(fresh)
 const modes=['Trộn','Nghĩa','Ngữ cảnh','Chính tả','Sở hữu','Sắp xếp từ','Gõ nguyên câu','Nghe cả câu']
 const subjects=Array.from(new Set(tab.list.map(u=>u.subject)))
 function begin(kind:'new'|'due'|'extra'){
  const pool=kind==='new'?allowed([...fresh.filter(u=>u.state),...fresh.filter(u=>!u.state)]):shuffled(kind==='due'?due:list.filter(u=>u.state))
  const selected=pool.slice(0,kind==='new'&&pool.some(u=>u.e.kind==='items')?Math.min(5,count):count)
  start({selected,mode:vocab?mode:'Trộn',learning:kind==='new',repair:hard,all})
 }
 useEffect(()=>{
  if(params.get('start')==='1'&&all.length&&!run){
   setParams({tab:tab.id},{replace:true})
   if(hard&&list.length)begin('extra')
   else if(due.length)begin('due')
   else if(eligible.length)begin('new')
   else if(list.some(u=>u.state))begin('extra')
  }
 },[params,store,run])
 if(run)return <Session run={run} exit={()=>start(undefined)}/>
 if(!all.length)return <section className="hero"><img className="scene" src="./autumn.svg" alt=""/><div className="intro"><h2>Chưa có thẻ để ôn</h2><p>Nhập từ vựng, ngữ pháp hoặc bộ thẻ để bắt đầu buổi học.</p><button className="primary" onClick={upload}><Import/>Nhập học liệu</button></div></section>
 const practiced=list.filter(u=>u.state).length
 const main=hard?'extra':due.length?'due':eligible.length?'new':'extra'
 const amount=(k:typeof main)=>Math.min(k==='new'&&eligible.some(u=>u.e.kind==='items')?5:count,count,k==='new'?eligible.length:k==='due'?due.length:practiced)
 const action=(k:typeof main)=>k==='new'?'Học mới':k==='due'?'Ôn đến hạn':hard?'Ôn từ khó':'Luyện thêm'
 const actions:(typeof main)[]=[main,...(hard?[]:(['new','due','extra'] as const).filter(k=>k!==main))]
 return <section className="review">
 <div className="chips">{tabs.map(t=><button key={t.id} aria-pressed={t===tab} onClick={()=>{setParams({tab:t.id});setScope([]);choose('Trộn')}}>{t.name} <b>{t.list.length}</b></button>)}</div>
 <div className="metrics">{[[Clock3,'Đến hạn',due.length],[Check,'Đã thuộc',list.filter(u=>(u.state?.schedule?.repetitions??0)>=3).length],[BookOpen,'Đã ôn hôm nay',list.filter(u=>u.state?.today).length]].map(([Icon,name,n]:any)=><div key={name}><Icon size={19}/><strong>{n}</strong><small>{name}</small></div>)}</div>
 <div className="setup">
 <div className="studybox">
 <h2>{hard?'Ôn lại các mục từng sai':'Chuẩn bị buổi học'}</h2>
 {!list.length?<><p>{hard?'Bạn chưa có mục nào cần sửa.':'Chưa có học liệu trong phạm vi này.'}</p>{!hard&&<button className="primary" onClick={upload}>Nhập học liệu</button>}</>:<>
 {!hard&&<p>{eligible.length} mục mới hoặc đang học · {due.length} đến hạn{fresh.length>eligible.length?' · Đã áp dụng hạn mức ngày':''}</p>}
 {amount(main)>0?<div className="launch">{actions.map(k=>amount(k)>0&&<button key={k} className={k===main?'primary':'outline'} onClick={()=>begin(k)}>{k===main&&<Play size={17}/>}{action(k)} · {amount(k)} (~{Math.ceil(amount(k)*(k==='new'?1:.4))} phút)</button>)}</div>:<p>Đã đạt hạn mức mới. Bạn có thể điều chỉnh trong Phạm vi.</p>}
 <div className="options">
 <h3>Số mục tối đa</h3><div className="chips">{[5,10,20,30,50].map(n=><button key={n} aria-pressed={count===n} onClick={()=>size(n)}>{n}</button>)}</div>
 {vocab&&<><h3>Chế độ ôn</h3><div className="chips">{modes.map(m=><button key={m} aria-pressed={m===mode} onClick={()=>choose(m)}>{m}</button>)}</div>
 <small>Chế độ áp dụng khi ôn và luyện thêm. Học mới theo L0–L3, tối đa 5 từ mỗi nhóm.</small></>}
 </div></>}
 </div>
 {subjects.length>0&&<div className="reviewSide"><div className="scope"><h3>Phạm vi</h3>
 {decks.length>0&&<><button aria-pressed={!scope.length} onClick={()=>setScope([])}>Tất cả trộn <b>{tab.list.length}</b></button>
 {decks.map(d=><button key={d.id} aria-pressed={scope.includes(d.id)} onClick={()=>setScope(scope.includes(d.id)?scope.filter(x=>x!==d.id):[...scope,d.id])}>{d.name} <b>{tab.list.filter(u=>u.e.kind==='cards'&&u.e.deck===d.id).length}</b></button>)}</>}
 <details><summary>Hạn mức mới / ngày</summary>
 {subjects.map(s=><Limit key={s+limits(s)} subject={s} value={limits(s)}/>)}</details>
 </div>
 {vocab&&<Steps/>}
 </div>}
 </div>
 </section>
}
export function Steps({stage}:{stage?:number}){
 return <div className="levels">{stages.map((s,i)=><div className={stage===i?'active':''} aria-current={stage===i?'step':undefined} key={i}><b>L{i}</b><small>{s}</small></div>)}</div>
}
