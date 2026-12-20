import {useState,useEffect} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {ArrowLeft,ArrowUpRight} from 'lucide-react'
import research from './research.json'
import './research.css'

const local=import.meta.env.DEV||import.meta.env.VITE_LOCAL_BOOKS==='yes'
function studyLink(n:number){
 if(n===1)return 'ngsl'
 if(n===2)return 'tsl'
 if(n===3)return 'A1'
 if(n===8||n===9)return 'pairs'
 if(n===22)return 'ell'
 if([7,10,11,35,36].includes(n))return 'dict'
 if(n===37||n===72)return 'audio'
 return 'books&q='+encodeURIComponent(research.sheets.MASTER_CATALOG[n][3])
}
const titles:Record<string,string>={
 MASTER_CATALOG:'Tất cả nguồn', PRIORITY_SOURCES:'30 nguồn ưu tiên',
 DOWNLOAD_LINKS:'Trang tìm tệp', LICENSES:'Quyền sử dụng', OPEN_DATASETS:'Dữ liệu mở',
 ENGLISH_KNOWLEDGE_MAP:'Tiếng Anh · Pre-A1 đến B2', TOEIC_KNOWLEDGE_MAP:'TOEIC · Part 1–7',
 UNIVERSITY_KNOWLEDGE_MAP:'Môn đại học', LEARNING_SCIENCE:'Khoa học ghi nhớ',
 RESEARCH_REPORT:'Báo cáo nghiên cứu', MISSING_RESOURCES:'Tài liệu còn thiếu', SOURCES:'Thông tin tra cứu'
}
const sheets:Record<string,string[][]>=research.sheets
const links:Record<string,Record<string,string>>=research.links
const sources=new Map(sheets.MASTER_CATALOG.slice(1).map(r=>[Number(r[0]),r]))
const fold=(s:string)=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
function external(url:string,label:string){
 return /^https?:\/\//i.test(url)?<a target="_blank" rel="noopener noreferrer" href={url}>{label}<ArrowUpRight size={17}/></a>:label
}
function references(ref:string){
 if(Object.hasOwn(sheets,ref))return <Link to={'?group='+ref}>{titles[ref]}</Link>
 const ids=ref.split(',').flatMap(part=>{
  const [start,end=start]=part.split('–').map(Number)
  return [...sources.keys()].filter(n=>n>=start&&n<=end)
 })
 return <details><summary>Nguồn {ref}</summary>
 {ids.map(id=>{const r=sources.get(id)!
 return <div key={id}>{external(r[7],id+'. '+r[3])}<small>{r[8]}</small></div>})}</details>
}
export function Research(){
 const [available,setAvailable]=useState<Record<string,string>>({})
 useEffect(()=>{
  if(local)fetch(import.meta.env.BASE_URL+'private/status.json').then(r=>r.json()).then(setAvailable).catch(()=>{})
 },[])
 const [params,setParams]=useSearchParams()
 const key=params.get('group')||''
 const group=Object.hasOwn(sheets,key)?key:'MASTER_CATALOG'
 return <section className="research">
 {(import.meta.env.DEV||import.meta.env.VITE_LOCAL_BOOKS==='yes')&&<Link className="researchLink" to="/lo-trinh">Cô Nhung Anna · 27 bài từ vựng và nghe F11–F14 →</Link>}
 <Link to="/"><ArrowLeft size={17}/>Kho học liệu</Link>
 <Link to="/thu-vien">Học ngay · Mở kho đã tải →</Link>
 <p>73 nguồn · Tổng hợp ngày 20/12/2026</p>
 <small>Đọc ghi chú ngay cả khi ngoại tuyến. Mở trang gốc cần Internet. Báo cáo giữ nguyên tình trạng lúc nghiên cứu. Chọn Mở trên máy để học từ nguồn đã tải. Điểm, quyền sử dụng và trạng thái truy cập theo báo cáo.</small>
 <label>Nhóm tài liệu<select value={group} onChange={e=>setParams({group:e.target.value})}>
 {Object.entries(titles).map(([k,title])=><option key={k} value={k}>{title} ({sheets[k].length-1})</option>)}</select></label>
 <Results available={available} key={group} group={group}/>
 </section>
}
function Results({group,available}:{group:string,available:Record<string,string>}){
 const [q,search]=useState('')
 const [priority,setPriority]=useState('')
 const [topic,setTopic]=useState('')
 const [head,...rows]=sheets[group]
 const notes=head[0]==='Chủ điểm'
 const name=notes?0:Math.max(head.indexOf('Nguồn'),head.indexOf('Tên tra cứu'))
 const url=head.findIndex(h=>h==='URL gốc'||h==='Địa chỉ')
 const filtered=rows.map((r,i)=>({r,i,source:sources.get(+r[0])})).filter(({r,source})=>
 (!priority||source?.[1]===priority)&&(!topic||source?.[2]===topic)&&fold(r.join(' ')).includes(fold(q.trim())))
 return <>
 <div className="researchFilters">
 <input type="search" placeholder="Tìm trong nhóm…" aria-label="Tìm trong nhóm" value={q} onChange={e=>search(e.target.value)}/>
 {!notes&&([[1,priority,setPriority,'Mọi mức ưu tiên'],[2,topic,setTopic,'Mọi chủ đề']] as const).map(([col,value,change,label])=>
 <select key={label} aria-label={label} value={value} onChange={e=>change(e.target.value)}>
 <option value="">{label}</option>
 {[...new Set(rows.map(r=>sources.get(+r[0])![col]))].sort().map(v=><option key={v}>{v}</option>)}
 </select>)}
 </div>
 <small aria-live="polite">{filtered.length} kết quả</small>
 {!filtered.length&&<button onClick={()=>{search('');setTopic('');setPriority('')}}>Xóa bộ lọc</button>}
 <div className="researchList">{filtered.map(({r,i,source})=>
 <article key={i}>
 {source&&<small>#{+r[0]} · {source[1]} · {source[2]}</small>}
 <h3>{r[name]}</h3>
 {!notes&&available[+r[0]]&&<Link to={'/thu-vien?set='+studyLink(+r[0])}>Mở trên máy · {available[+r[0]]} →</Link>}
 {notes?<><p>{external(r[1],r[1])}</p>{references(r[2])}</>:<>
 <p>{source?.[6]}</p>
 <details><summary>Chi tiết và quyền sử dụng</summary>
 {head.map((h,j)=>[0,name,url,head.indexOf('Cách dùng và giới hạn')].includes(j)?null:
 <p key={h}><b>{h}</b> · {external(links[group]?.[String.fromCharCode(65+j)+(i+2)]||'',r[j])}</p>)}
 {!head.includes('Quyền sử dụng')&&<p>{source?.[8]}</p>}
 </details>
 {external(r[url],'Mở trang gốc')}
 {sheets.MISSING_RESOURCES.slice(1).filter(t=>t[2]===String(+r[0])&&t[1].startsWith('https://')).map(t=><div key={t[0]}>{external(t[1],t[0]+' · liên kết gốc')}</div>)}
 </>}
 </article>)}</div></>
}
