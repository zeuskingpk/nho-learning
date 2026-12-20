import {Flip} from './Flip'
import {useState,useEffect} from 'react'
import {remember} from './bookmark'
import {Link,useSearchParams} from 'react-router-dom'
import './anna.css'

type Q=[number,string,string,Record<string,string>,string]
type Lesson={words:string[][],qs:Q[]}
type Unit=[number,string,number,number]
const base=import.meta.env.BASE_URL+'course/'
const sessions=['F2','F2','F3','F3','F3','F3–4','F5–6','F6','F6–7','F7','F7','F10',...Array(4).fill('F11'),'F12','F12',...Array(3).fill('F13'),...Array(6).fill('F14')]
const clean=(s:string)=>s.normalize('NFKC').replace(/[’‘]/g,"'").toLowerCase().replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'')
const right=(q:Q,s:string)=>!!s.trim()&&q[2].replace('product(s)','product/products').split('/').some(v=>clean(v)===clean(s))
function useJSON<T>(path:string){
 const [data,set]=useState<T>(),[failed,fail]=useState(false)
 useEffect(()=>{let live=true
 fetch(base+path+'.json').then(r=>r.json()).then(v=>{if(live)set(v)}).catch(()=>{if(live)fail(true)})
 return ()=>{live=false}},[path])
 return {data,failed}
}
export function Anna(){
 const {data,failed}=useJSON<Unit[]>('index')
 const [p]=useSearchParams(),id=Number(p.get('bai')),f=Number(p.get('nghe'))
 if(!data)return <p>{failed?'Không mở được kho trên máy.':'Đang tải bài…'}</p>
 const unit=data.find(u=>u[0]===id)
 return <section className="anna">
 <Link to={'/lo-trinh?bai='+(unit?'v'+id:'l'+f)}>← Về lộ trình</Link>
 {unit?<Vocab key={id} unit={unit}/>:f>=11&&f<=14&&Number.isInteger(f)?<Listening key={f} f={f}/>:<>
 <h2>Khóa F · Cô Nhung Anna</h2>
 <p>Học theo buổi, bỏ qua từ đã biết và chọn khoảng 15–18 từ mới mỗi ngày theo hướng dẫn của cô.</p>
 <h3>Nghe hiểu</h3>
 <div className="annaGrid">{[11,12,13,14].map(n=><Link key={n} to={'?nghe='+n}>F{n} · Part {n-10} →</Link>)}</div>
 <h3>Test Vocab</h3>
 <div className="annaGrid">{data.map(([n,title,w,c])=><Link key={n} to={'?bai='+n}><strong>{sessions[n-1]} · Test {n}</strong>{title}<small>{w} thẻ · {c} câu</small></Link>)}</div>
 </>}
 </section>
}
function Vocab({unit:[id,title]}:{unit:Unit}){
 const {data,failed}=useJSON<Lesson>('v'+id)
 const [params]=useSearchParams()
 const [tab,select]=useState([1,2,3].includes(Number(params.get('tab')))?Number(params.get('tab')):0),[i,go]=useState(0),[open,flip]=useState(false)
 if(!data)return <p>{failed?'Không đọc được bài.':'Đang mở…'}</p>
 const [w,v,pos,ipa,en,vi]=data.words[i]
 const groups=[[],data.qs.filter(q=>q[2].match(/^[a-t]$/)&&Object.keys(q[3]).length),data.qs.filter(q=>q[3].A),data.qs.filter(q=>!Object.keys(q[3]).length)]
 return <><small>{sessions[id-1]} · Test Vocab {id}</small><h2>{title}</h2>
 <div className="annaTabs">{['Học từ','Nối nghĩa','Chọn đáp án','Điền từ'].map((s,j)=><button key={s} aria-pressed={tab===j} onClick={()=>select(j)}>{s}</button>)}</div>
 {tab!==0&&<small>Trình duyệt này tự lưu câu trả lời. Điểm chỉ tính cho phần đang mở.</small>}
 {tab===0?<article><small>Thẻ {i+1} / {data.words.length}</small><Flip key={i} front={<><b>{w}</b>{pos} {ipa}</>} back={<><b>{v}</b>{en}<span>{vi}</span></>} open={open} turn={flip}/>
 <div className="annaTabs"><button disabled={!i} onClick={()=>{go(i-1);flip(false)}}>← Trước</button>
 <button onClick={()=>{go((i+1)%data.words.length);flip(false)}}>{i===data.words.length-1?'Từ đầu':'Tiếp →'}</button></div></article>:
 <Quiz key={tab} name={'v'+id+'-'+tab} list={groups[tab]}/>}
 {id===6&&tab===2&&<p>Đề gốc thiếu câu 19 nên câu này không được tính điểm.</p>}
 </>
}
type Attempt={values:string[],done:boolean,at?:number,times?:number[]}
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
  const next={...v,at,times:v.values.map((value,i)=>value!==values[i]||done&&!v.done?at:state.times?.[i]??0)}
  set(next);try{localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event('nho-change'))}catch{warning(true)}}
 const correct=list.filter((q,j)=>right(q,values[j])).length
 return <div className="annaQuiz">
 <p role="status">{done?'Đúng '+correct+' / '+list.length:'Đã trả lời '+values.filter(v=>v.trim()).length+' / '+list.length}</p>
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
 <input aria-label={label} autoComplete="off" disabled={done} placeholder="Nhập phần còn thiếu…" value={values[j]} onChange={e=>choose(e.target.value)}/>}
 {done&&<div className="annaResult"><b>{right(q,values[j])?'✓ Đúng':values[j]?'Chưa khớp':'Chưa trả lời'}</b> · {opts[a]?a+'. '+opts[a]:a}{detail&&<p>{detail}</p>}</div>}
 </article>})}
 {done?<><h3>Đúng {correct} / {list.length}</h3>{after}<button className="outline" onClick={()=>update(init())}>Làm lại</button></>:<button className="primary" onClick={()=>update({...state,done:true})}>Chấm bài</button>}
 </div>
}

const groups:Record<number,[string,number,string,number[]][]>={
 11:[['1.1',1,'BBAB',[1]],['1.2',1,'BB',[2]],['1.3',1,'',[2]],['1.4',1,'AB',[2]],['1.5a',4,'A',[3]],['1.5b',5,'D',[3]],['1.5c',6,'C',[3]]],
 12:Array.from('BCACABACCB',(c,j)=>['2.'+(j+1),22+j,c,[]]),
 13:[['3.1',1,'CA',[1]],['3.2',3,'AC',[1]],['3.3',5,'BC',[2]],['3.4',56,'CAD',[2]],['3.5',59,'CDA',[2,3]],['3.6',62,'CDA',[3]]],
 14:[['4.1',1,'BAD',[1]],['4.2',11,'DCC',[2]],['4.3',14,'ACB',[2]],['4.4',11,'ADA',[3]],['4.5',1,'ACD',[3]],['4.6',11,'CBA',[4]],['4.7',14,'ADA',[4]]]
}
const fill:Record<string,string[]>={
 '1.2':['are chopping up','are wearing aprons','are boiling water','stove','are riding','are leaning against a fence','are taking','scenery'],
 '1.3':['The workers','some furniture','A man','pointing at','Some people are reading','One of the men','off the shelf','Some of the shoppers are pushing'],
 '1.4':['Some people','holding onto','railing','Some women are resting','One of the men is','through binoculars','handing money','cashier','standing in line','cafeteria','One of the women is putting']
}
const fillPositions:Record<string,string[]>={
 '1.2':['1A','1B','1C · ô 1','1C · ô 2','2A','2B','2C · ô 1','2C · ô 2'],
 '1.3':['1 · ô 1','1 · ô 2','2 · ô 1','2 · ô 2','3','4 · ô 1','4 · ô 2','5'],
 '1.4':['1A · ô 1','1A · ô 2','1A · ô 3','1B','1C · ô 1','1C · ô 2','2A · ô 1','2A · ô 2','2B · ô 1','2B · ô 2','2C']
}
function Listening({f}:{f:number}){
 const [params]=useSearchParams()
 const [j,pick]=useState(()=>Math.max(0,groups[f].findIndex(([file])=>file===params.get('file'))))
 const [file,n,letters,pages]=groups[f][j]
 const abc=f===12||f===13&&j<3||f===11&&[1,3].includes(j)?'ABC':'ABCD'
 const list:Q[]=Array.from(letters,(k,i)=>[n+i,'Chọn đáp án',k,Object.fromEntries(Array.from(abc,c=>[c,''])),''])
 fill[file]?.forEach((a,i)=>list.push([i+1,(file==='1.3'?'Câu ':'Tranh ')+fillPositions[file][i],a,{},'']))
 return <><h2>F{f} · Listening Part {f-10}</h2>
 <div className="annaTabs">{groups[f].map(([id],i)=><button key={id} aria-pressed={j===i} onClick={()=>pick(i)}>{id}</button>)}</div>
 <audio controls key={file} src={base+file+'.mp3'}/>
 <small>File {file} {letters&&'· Câu '+n+(letters.length>1?'–'+(n+letters.length-1):'')}{letters?' · '+abc.split('').join(', '):'Điền từ'}</small>
 <div className="annaPaper"><div>{pages.map(k=><a key={k} href={base+'f'+f+'-'+k+'.jpg'} target="_blank" rel="noreferrer"><img alt={'Đề trang '+k+' · mở ảnh lớn'} src={base+'f'+f+'-'+k+'.jpg'}/></a>)}</div>
 <Quiz key={file} name={file} list={list}/></div>
 </>
}

