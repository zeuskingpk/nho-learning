import {DomMeal} from './Dom'
import {Flip} from './Flip'
import {useState,useEffect} from 'react'
import {remember} from './bookmark'
import {Link,useSearchParams} from 'react-router-dom'
import './anna.css'

type Q=[number,string,string,Record<string,string>,string]
type Lesson={words:string[][],qs:Q[]}
type Unit=[number,string,number,number]
import {hasNewAnswers,matchesAnswer} from './quizAnswer'
import type {Reading} from './reading'
export function Anna({course}:{course?:Reading}){
 const [p]=useSearchParams(),id=Number(p.get('bai'))
 const data=course?.practice.find(v=>v.id==='v'+id)
 const lesson=course?.units.find(v=>v.id==='v'+id)
 if(!data||!lesson)return <Link to="/lo-trinh">Mở lộ trình để chọn bài hoặc nhập học liệu Reading →</Link>
 return <section className="anna"><Link to={'/lo-trinh?bai=v'+id}>← Về lộ trình</Link>
 <Vocab key={id} data={data} unit={[id,lesson.title,data.words.length,data.qs.length]}/></section>
}
function Vocab({unit:[id,title],data}:{unit:Unit,data:Lesson}){
 const [params,setParams]=useSearchParams()
 const tab=[1,2,3].includes(Number(params.get('tab')))?Number(params.get('tab')):0
 const select=(next:number)=>setParams({bai:String(id),tab:String(next)},{replace:true})
 const [i,go]=useState(0),[open,flip]=useState(false)
 const [w,v,pos,ipa,en,vi]=data.words[i]
 const groups=[[],data.qs.filter(q=>q[2].match(/^[a-t]$/)&&Object.keys(q[3]).length),data.qs.filter(q=>q[3].A),data.qs.filter(q=>!Object.keys(q[3]).length)]
 return <><small>Từ vựng theo chủ đề · Bộ {id}</small><h2>{title}</h2>
 <div className="annaTabs">{['Học từ','Nối nghĩa','Chọn đáp án','Điền từ'].map((s,j)=><button key={s} aria-pressed={tab===j} onClick={()=>select(j)}>{s}</button>)}</div>
 {id===6&&<p>{['14 cấu trúc động từ và 16 cụm cần chú ý khi chia động từ.','Nối 6 cấu trúc V-ing và 4 cấu trúc to V với nghĩa tương ứng.','Chọn động từ phù hợp với chủ ngữ. Đề gốc thiếu câu 19 nên chỉ chấm 17 câu. Một số câu được chỉnh để làm rõ ngữ cảnh và sửa ngữ pháp.','Dựa vào câu tiếng Việt để điền cấu trúc đã học.'][tab]}</p>}
 {tab===3&&<small>Điền đúng phần còn thiếu theo cụm đã học. Nếu có nhiều đáp án ngăn bằng dấu /, chỉ cần một đáp án.</small>}
 {tab!==0&&<small>Trình duyệt này tự lưu câu trả lời. Điểm chỉ tính cho phần đang mở.</small>}
 {tab===0?<article><small>Thẻ {i+1} / {data.words.length}</small><Flip key={i} front={<><b>{w}</b>{pos} {ipa}</>} back={<><b>{v}</b>{en}<span>{vi}</span></>} open={open} turn={flip}/>
 <div className="annaTabs"><button disabled={!i} onClick={()=>{go(i-1);flip(false)}}>← Trước</button>
 <button onClick={()=>{go((i+1)%data.words.length);flip(false)}}>{i===data.words.length-1?'Từ đầu':'Tiếp →'}</button></div></article>:
 <Quiz key={tab} name={'v'+id+'-'+tab} list={groups[tab]}/>}

 </>
}
type Attempt={grading?:2,values:string[],done:boolean,at?:number,times?:number[]}
function Quiz({name,list,after}:{name:string,list:Q[],after?:React.ReactNode}){
 const key='nho:anna:v1:'+name
 const init=()=>({values:list.map(()=>''),done:false})
 const [state,set]=useState<Attempt>(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')||init()}catch{return init()}})
 const [warn,warning]=useState(false)
 useEffect(()=>{
  function refresh(){
   const data=localStorage.getItem(key)
   if(data)set(JSON.parse(data))
  }
  window.addEventListener('nho-answer',refresh)
  return ()=>window.removeEventListener('nho-answer',refresh)
 },[key])
 const {values,done}=state
 function update(v:Attempt){
  const lesson=name.startsWith('v')?name.split('-')[0]:'l'+(10+Number(name.split('.')[0]))
  remember({lesson,quiz:v.done?undefined:name})
  const at=Date.now()
  const next:Attempt={...v,...(v.done&&hasNewAnswers(name)?{grading:2 as const}:{}),at,times:v.values.map((value,i)=>value!==values[i]||done&&!v.done?at:state.times?.[i]??0)}
  set(next);try{localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event('nho-change'))}catch{warning(true)}}
 const right=(q:Q,value:string)=>matchesAnswer(name,q[0],q[2],value,done&&state.grading!==2)
 const correct=list.filter((q,j)=>right(q,values[j])).length
 return <div className="annaQuiz">
 <p role="status">{done?'Đúng '+correct+' / '+list.length:'Đã trả lời '+values.filter(v=>v.trim()).length+' / '+list.length}</p>
 {done&&<DomMeal correct={correct} total={list.length}/>}
 {done&&!state.grading&&list.some((q,j)=>!right(q,values[j])&&matchesAnswer(name,q[0],q[2],values[j]))&&<small>Giữ điểm lần nộp cũ. Khi làm lại, bài này chấp nhận thêm cách viết tương đương.</small>}
 {warn&&<small>Không lưu được trên trình duyệt này.</small>}
 {list.map((q,j)=>{
 const [num,x,a,opts,detail]=q
 const choose=(v:string)=>update({done:false,values:values.map((s,k)=>j===k?v:s)})
 const keys=Object.keys(opts).sort()
 const matching=!!keys.length&&/^[a-t]$/.test(a)
 const label=keys.length||name.startsWith('v')?'Câu '+num:'Ô điền '+num+' · '+x
 return <article key={j}><strong>{num}. {x}</strong>
 {matching?<select aria-label={label} disabled={done} value={values[j]} onChange={e=>choose(e.target.value)}>
 <option value="">Chọn nghĩa…</option>
 {values[j]&&!keys.includes(values[j])&&<option disabled value={values[j]}>{values[j]} · ngoài nhóm, chọn lại</option>}{keys.map(k=><option key={k} value={k}>{k}. {opts[k]}</option>)}</select>:
 keys.length?<div className="annaTabs">{keys.map(k=><button key={k} disabled={done} aria-pressed={values[j]===k} onClick={()=>choose(k)}>{k}{opts[k]?' · '+opts[k]:''}</button>)}</div>:
 <input autoFocus={j===Math.max(0,values.findIndex(v=>!v.trim()))&&!done} autoCapitalize="none" spellCheck={false} enterKeyHint={j===list.length-1?'done':'next'}
 onKeyDown={e=>{
  if(e.key!=='Enter'||e.nativeEvent.isComposing)return
  e.preventDefault()
  const inputs=e.currentTarget.closest('.annaQuiz')?.querySelectorAll('input')
  if(inputs?.[j+1])inputs[j+1].focus()
  else e.currentTarget.closest('.annaQuiz')?.querySelector<HTMLButtonElement>('button.primary')?.focus()
 }} aria-label={label} autoComplete="off" disabled={done} placeholder="Nhập phần còn thiếu…" value={values[j]} onChange={e=>choose(e.target.value)}/>}
 {done&&<div className="annaResult"><b>{right(q,values[j])?'✓ Đúng':values[j]?'Chưa khớp':'Chưa trả lời'}</b> · {matching?x+' → '+a+'. '+opts[a]:opts[a]?a+'. '+opts[a]:a}{detail&&<p>{detail}</p>}</div>}
 </article>})}
 {done?<><h3>Đúng {correct} / {list.length}</h3>{after}<button className="outline" onClick={()=>update(init())}>Làm lại</button></>:<button className="primary" onClick={()=>update({...state,done:true})}>Chấm bài</button>}
 </div>
}
