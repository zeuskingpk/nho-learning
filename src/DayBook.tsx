import {useState,useRef,type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {Check,Plus,X,Flag,ChevronDown,ChartNoAxesCombined,CalendarDays,NotebookPen,ListChecks} from 'lucide-react'
import {type Store,writeItem} from './db'
import {tones,type Item,searchKey} from './organizer'
import {Planner} from './Planner'
import './daybook.css'

const fmt=(d:string)=>d.split('-').reverse().join('/')
const tabs=[['Trong ngày',ListChecks],['Lịch tuần',CalendarDays],['Nhật ký',NotebookPen]] as const
export function DayBook({store,today,date,select,children}:{store:Store,today:string,date:string,select:(d:string)=>void,children:ReactNode}){
 const [tab,show]=useState(0),[draft,edit]=useState<Item>(),[error,warn]=useState(''),[busy,lock]=useState(false)
 const [query,search]=useState(''),[tag,filter]=useState(''),[type,kind]=useState('note'),[all,scope]=useState(true)
 const dialog=useRef<HTMLDialogElement>(null)
 const data=store.organizer
 const tags=[...new Set(data.map(i=>i.tag).filter(Boolean))].sort()
 const tasks=data.filter(i=>i.day===date&&i.kind==='task').sort((a,b)=>Number(a.done)-Number(b.done)||Number(b.flag)-Number(a.flag)||(a.time||'z').localeCompare(b.time||'z'))
 const matches=data.filter(i=>(all||i.day===date)&&(!type||i.kind===type)&&(!tag||i.tag===tag)&&searchKey([i.title,i.tag,i.body,...i.checks.map(c=>c.text)].join(' ')).includes(searchKey(query.trim()))).sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time))
 function open(item?:Item,note=false){
  warn('')
  edit(item??{id:crypto.randomUUID(),day:date,time:note?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'}).format(new Date()):'',kind:note?'note':'task',title:'',body:'',color:note?'purple':'blue',tag:'',done:false,flag:false,checks:[]})
  dialog.current?.showModal()
 }
 async function save(item:Item,fromForm=false,remove=false){
  if(busy)return
  lock(true);warn('')
  try{
   await writeItem(item,remove)
   if(fromForm){
    dialog.current?.close()
    if(!remove)select(item.day)
    if(tab===2){search('');filter('');kind(item.kind)}
   }
   if(remove&&item.tag===tag)filter('')
  }catch{warn('Chưa lưu được. Kiểm tra tiêu đề, độ dài từng dòng và dung lượng trống.')}
  finally{lock(false)}
 }
 function card(item:Item,history=false){
  const task=item.kind==='task'
  return <div className={'bookCard tint '+item.color} key={item.id}>
   <button className="bookBody" onClick={()=>open(item)}>
   <b>{item.flag&&<Flag size={14} fill="currentColor"/>} {item.done?<s>{item.title}</s>:item.title}</b>
   {item.body&&<span>{item.body}</span>}
   <small>{history&&fmt(item.day)+' · '}{item.time||(task?'Cả ngày':'Ghi chú')}{item.tag&&<em>{item.tag}</em>}{item.checks.length>0&&' · '+item.checks.filter(c=>c.done).length+'/'+item.checks.length}</small>
   </button>
   {task&&<button className="bookCheck" disabled={busy} aria-pressed={item.done} aria-label={(item.done?'Mở lại ':'Hoàn thành ')+item.title} onClick={()=>save({...item,done:!item.done})}><Check size={18}/></button>}
   {!!item.checks.length&&<div className="bookList">{item.checks.map((r,i)=><label key={i}><input type="checkbox" checked={r.done} disabled={busy} onChange={()=>save({...item,checks:item.checks.map((c,j)=>j===i?{...c,done:!c.done}:c)})}/>{r.done?<s>{r.text}</s>:r.text}</label>)}</div>}
  </div>
 }
 return <>
 <div className="bookTabs">{tabs.map(([name,Icon],i)=><button key={name} aria-pressed={i===tab} onClick={()=>show(i)}><Icon size={17}/>{name}</button>)}
 <Link to={'/tien-do?period=year&day='+(date>today?today:date)}><ChartNoAxesCombined size={17}/>Báo cáo</Link></div>
 {error&&!dialog.current?.open&&<p role="alert">{error}</p>}
 {tab===0&&<>
 <div className="row bookHeading"><h2>Việc cần làm <small>{tasks.filter(t=>t.done).length}/{tasks.length}</small></h2>
 <button className="addGoal" onClick={()=>open()}><Plus size={17}/> Thêm việc</button></div>
 {tasks.length?<details className="taskGroup" open><summary><ChevronDown size={16}/> {tasks.some(t=>!t.done)?'Còn '+tasks.filter(t=>!t.done).length+' việc':'Đã xong tất cả'} · {fmt(date)}</summary>
 {tasks.map(i=>card(i))}</details>:<small>Chưa có việc vào {fmt(date)}. Thêm việc một lần ở đây, đặt thói quen lặp lại bên dưới.</small>}
 {children}</>}
 {tab===2&&<section className="bookJournal">
 <div className="row bookHeading"><h2>Nhật ký</h2><button className="addGoal" onClick={()=>open(undefined,true)}><Plus size={17}/> Viết nhật ký</button></div>
 <div className="bookFilters">
 <input type="search" placeholder="Tìm nội dung hoặc nhãn" aria-label="Tìm trong nhật ký" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Lọc nhãn" value={tag} onChange={e=>filter(e.target.value)}><option value="">Tất cả nhãn</option>{tags.map(t=><option key={t}>{t}</option>)}</select>
 <select aria-label="Loại mục" value={type} onChange={e=>kind(e.target.value)}><option value="">Tất cả mục</option><option value="note">Ghi chú</option><option value="task">Việc cần làm</option></select>
 <select aria-label="Khoảng ngày" value={all?'all':'date'} onChange={e=>scope(e.target.value==='all')}><option value="all">Mọi ngày</option><option value="date">{fmt(date)}</option></select>
 </div>
 <small>{matches.length?matches.length+' mục · Chạm nội dung để sửa':'Không có mục phù hợp.'}</small>
 {matches.map(i=>card(i,true))}</section>}
 {tab!==0&&<Planner store={store} date={date} select={select} journal={tab===2} task={open}/>}
 <dialog ref={dialog} className="bookDialog" aria-labelledby="item-title">
 {draft&&<form key={draft.id} onSubmit={e=>{
  e.preventDefault()
  const f=new FormData(e.currentTarget),v=(k:string)=>String(f.get(k)??'').trim()
  const remaining=draft.checks.slice()
  const checks=v('checks').split('\n').map(s=>s.trim()).filter(Boolean).map(text=>{
   const i=remaining.findIndex(c=>c.text===text)
   return i<0?{text,done:false}:remaining.splice(i,1)[0]
  })
  save({...draft,day:v('day'),time:v('time'),title:v('title'),tag:v('tag'),body:v('body'),flag:f.has('flag'),color:v('color') as Item['color'],checks},true)
 }}>
 <div className="row"><h2 id="item-title">{draft.kind==='task'?'Việc cần làm':'Viết nhật ký'}</h2><button type="button" aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button></div>
 <label>Tiêu đề<input name="title" maxLength={120} required defaultValue={draft.title}/></label>
 <div className="bookPair"><label>Ngày<input type="date" name="day" defaultValue={draft.day} required/></label><label>Giờ (tùy chọn)<input type="time" name="time" defaultValue={draft.time}/></label></div>
 <div className="bookPair"><label>Nhãn<input list="bookTags" name="tag" maxLength={40} placeholder="Ví dụ Từ vựng" defaultValue={draft.tag}/></label>
 <datalist id="bookTags">{tags.map(t=><option key={t}>{t}</option>)}</datalist>
 <label>Màu<select name="color" defaultValue={draft.color}>{Object.entries(tones).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
 {draft.kind==='task'&&<label className="check"><input type="checkbox" name="flag" defaultChecked={draft.flag}/>Ưu tiên</label>}
 <label>Ghi chú<textarea name="body" rows={3} maxLength={5000} defaultValue={draft.body}/></label>
 <label>Danh sách kiểm tra<textarea name="checks" placeholder="Mỗi việc một dòng" rows={2} defaultValue={draft.checks.map(c=>c.text).join('\n')}/></label>
 <small>Lưu trên thiết bị và trong bản sao JSON v2. Không tự đồng bộ ghi chú riêng.</small>
 {error&&<p role="alert">{error}</p>}
 <div className="launch"><button disabled={busy} className="primary">{draft.kind==='task'?'Lưu việc':'Lưu nhật ký'}</button>
 {data.some(i=>i.id===draft.id)&&<button className="outline" disabled={busy} type="button" onClick={()=>{if(confirm('Xóa “'+draft.title+'”?'))save(draft,true,true)}}>Xóa</button>}</div>
 </form>}</dialog>
 </>
}
