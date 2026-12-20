import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Favorite} from './Favorite'
import {Link,useSearchParams} from 'react-router-dom'
import {Plus,Import,ArrowLeft,Pencil,Trash2,Download,Layers,X} from 'lucide-react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {card,deckModel,type Card,type Deck,type Entry} from './schema'
import {db,save,download,type Store,vietnamDate} from './db'
import {anki,mathOptions,validateEntry} from './import'
type Item=Extract<Entry,{kind:'cards'}>
const types={basic:'Hai mặt',cloze:'Điền chỗ trống',formula:'Công thức',code:'Code'}
export function Formula({value}:{value:string}){
 const el=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(el.current)try{katex.render(value,el.current,{...mathOptions,displayMode:true})}
  catch{el.current.textContent='Kiểm tra lại LaTeX'}
 },[value])
 return <div className="math" ref={el}/>
}
function cardText(c:Card){
 return [c.front,c.back,c.chapter,c.latex,c.conditions,c.example,c.language,...c.tags].join(' ').toLowerCase()
}
export function Decks({store,upload}:{store:Store,upload:(id?:string)=>void}){
 const [params,setParams]=useSearchParams()
 const active=store.decks.find(d=>d.id===params.get('deck'))
 const [query,search]=useState('')
 const [tag,filter]=useState('')
 const [mode,change]=useState<'deck'|'card'|'delete'>('deck')
 const [item,edit]=useState<Card>()
 const [draft,setDraft]=useState<Deck>()
 const [type,choose]=useState<Card['type']>('basic')
 const [latex,write]=useState('')
 const [error,warn]=useState('')
 const [session,bump]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 function open(m:typeof mode,c?:Card,d?:Deck){
  bump(n=>n+1)
  warn('');edit(c);setDraft(d);change(m);choose(c?.type||'basic');write(c?.latex||'')
  dialog.current?.showModal()
 }
 useLayoutEffect(()=>{
  search('');filter('')
  window.scrollTo(0,0)
 },[active?.id])
 const cards=store.entries.filter((e):e is Item=>e.kind==='cards'&&(!active||e.deck===active.id))
 const tags=Array.from(new Set(cards.flatMap(e=>e.data.tags)))
 useEffect(()=>{if(tag&&!tags.includes(tag))filter('')},[tag,store.entries])
 const q=query.trim().toLowerCase()
 const visible=cards.filter(e=>(!tag||e.data.tags.includes(tag))&&cardText(e.data).includes(q))
 const decks=store.decks.filter(d=>(!tag&&(d.name+' '+d.subject).toLowerCase().includes(q))||visible.some(c=>c.deck===d.id))
 const subjects=Array.from(new Set(decks.map(d=>d.subject)))
 async function submit(form:HTMLFormElement){
  const fd=new FormData(form)
  const get=(k:string)=>{
   const value=String(fd.get(k)??'')
   return k==='back'&&type==='code'?value:value.trim()
  }
  try{
   if(mode==='deck'){
    const d=deckModel.parse({id:draft?.id??crypto.randomUUID(),name:get('name'),subject:get('subject'),deadline:get('deadline')})
    await save([],d)
    if(!draft)setParams({deck:d.id})
   }else if(mode==='card'&&active){
    const data=card.parse({id:item?.id??crypto.randomUUID(),type,front:get('front'),back:get('back'),
     tags:get('tags').split(',').map(t=>t.trim()).filter(Boolean),chapter:get('chapter'),
     source:item?.source??'original',license:item?.license??'original',latex:get('latex'),language:get('language'),
     example:fd.has('example')?get('example'):item?.example,conditions:fd.has('conditions')?get('conditions'):item?.conditions})
    const e:Item={kind:'cards',deck:active.id,data}
    validateEntry(e)
    await save([e])
   }else if(mode==='delete'){
    if(item)await db.entries.delete(['cards',item.id])
    else if(draft){
     await db.transaction('rw',db.entries,db.decks,async()=>{
       await db.entries.where('deck').equals(draft.id).delete()
       await db.decks.delete(draft.id)
     })
     setParams({})
    }
   }
   dialog.current?.close()
  }catch(e){warn(e instanceof Error&&e.message.startsWith('Công thức')?e.message:'Kiểm tra các trường bắt buộc. Thẻ điền chỗ trống cần có {{c1::đáp án}}.')}
 }
 return <section className="decks">
 {active&&<Link to="/bo-the"><ArrowLeft size={18}/>Tất cả bộ thẻ</Link>}
 <div className="tools deckHead">
 <div><h2>{active?.name??'Bộ thẻ của bạn'}</h2><small>{active?active.subject+' · ':store.decks.length+' bộ · '}{cards.length} thẻ{active?.deadline?' · Hạn '+active.deadline:''}</small></div>
 <div className="tools deckCreate">
 <button className="outline" onClick={()=>upload(active?.id)}><Import size={18}/>Nhập học liệu</button>
 <button className="primary" onClick={()=>open(active?'card':'deck')}><Plus size={19}/>{active?'Thêm thẻ':'Tạo bộ thẻ'}</button>
 </div></div>
 {active&&<div className="deckManage">
 <button onClick={()=>open('deck',undefined,active)}><Pencil size={17}/>Sửa bộ</button>
 <button disabled={!cards.length} onClick={async()=>{try{await download(active.name+'.csv',anki(cards))}catch{window.alert('Chưa lưu tệp CSV.')}}}><Download size={17}/>Xuất CSV Anki</button>
 <button className="remove" onClick={()=>open('delete',undefined,active)}><Trash2 size={17}/>Xóa bộ</button>
 </div>}
 {!!store.decks.length&&<div className="filters">
 <input type="search" aria-label="Tìm kiếm" placeholder={active?'Tìm nội dung thẻ':'Tìm bộ, môn hoặc nội dung thẻ'} value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Lọc nhãn" value={tag} onChange={e=>filter(e.target.value)}><option value="">Tất cả nhãn ({cards.length})</option>
 {tags.map(t=><option value={t} key={t}>{t} ({cards.filter(c=>c.data.tags.includes(t)).length})</option>)}</select></div>}
 {!store.decks.length?<div className="empty"><Layers size={36}/><h3>Chưa có bộ thẻ nào</h3><small>Tạo bộ đầu tiên hoặc nhập từ tệp có sẵn.</small></div>:
 !active?subjects.length?subjects.map(s=><section key={s}><h3>{s}</h3><div className="deckgrid">
 {decks.filter(d=>d.subject===s).map(d=><Link key={d.id} to={'?deck='+encodeURIComponent(d.id)}>
 <span className="tile"><Layers/></span><div><strong>{d.name}</strong><small>{cards.filter(c=>c.deck===d.id).length} thẻ {d.deadline&&(d.deadline<vietnamDate(new Date())?' · Quá hạn ':' · Hạn ')+d.deadline}</small></div></Link>)}
 </div></section>):<p>Không tìm thấy bộ phù hợp.</p>:
 visible.length?<div className="cardList">{visible.map(({data:c})=><article key={c.id}>
 <div className="cardHead"><span>{types[c.type]}</span>
 <div className="actions"><Favorite id={'cards:'+c.id}/><button title="Sửa thẻ" aria-label="Sửa thẻ" onClick={()=>open('card',c)}><Pencil size={18}/></button><button title="Xóa thẻ" className="remove" aria-label="Xóa thẻ" onClick={()=>open('delete',c)}><Trash2 size={18}/></button></div></div>
 <strong>{c.type==='cloze'?c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'[…]'):c.front}</strong>
 {c.type==='formula'&&<Formula value={c.latex}/>}
 {c.type==='cloze'&&<p>{c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'$1')}</p>}
 {c.type==='code'?<pre>{c.back}</pre>:c.back&&<p>{c.back}</p>}
 {c.conditions&&<small>Điều kiện · {c.conditions}</small>}{c.example&&<small>Ví dụ · {c.example}</small>}
 {(c.chapter||c.language||c.tags.length>0)&&<small className="cardMeta">{[c.chapter,c.language,...c.tags].filter(Boolean).join(' · ')}</small>}
 </article>)}</div>:<p>{cards.length?'Không tìm thấy thẻ phù hợp.':'Bộ này đang trống. Hãy thêm thẻ đầu tiên.'}</p>}
 <dialog ref={dialog} aria-labelledby="editor" onClose={()=>{edit(undefined);setDraft(undefined);warn('')}}>
 <div className="row"><h2 id="editor">{mode==='delete'?'Xác nhận xóa':mode==='deck'?draft?'Sửa bộ thẻ':'Tạo bộ thẻ':item?'Sửa thẻ':'Thêm thẻ'}</h2>
 <button aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button></div>
 <form key={session} onSubmit={e=>{e.preventDefault();submit(e.currentTarget)}}>
 <div className="editorFields">
 {mode==='delete'?<p>{item?'Xóa thẻ “'+item.front+'”?':'Xóa bộ “'+draft?.name+'” và toàn bộ thẻ bên trong?'} Không thể hoàn tác.</p>:
 mode==='deck'?<>
 <label>Tên bộ<input name="name" required defaultValue={draft?.name}/></label>
 <label>Môn học<input name="subject" required defaultValue={draft?.subject} list="subjects"/></label>
 <datalist id="subjects">{subjects.map(s=><option key={s}>{s}</option>)}</datalist>
 <label>Hạn học (tùy chọn)<input name="deadline" type="date" defaultValue={draft?.deadline}/></label></>:<>
 <label>Loại thẻ<select value={type} onChange={e=>choose(e.target.value as Card['type'])}>{Object.entries(types).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label>{type==='formula'?'Tên công thức':type==='cloze'?'Câu có {{c1::đáp án}}':'Mặt trước'}<textarea name="front" required defaultValue={item?.front}/></label>
 {type==='formula'&&<>
 <label>LaTeX<input name="latex" required value={latex} onChange={e=>write(e.target.value)}/></label>
 <Formula value={latex}/>
 <label>Điều kiện áp dụng<input name="conditions" defaultValue={item?.conditions??''}/></label>
 <label>Ví dụ<input name="example" defaultValue={item?.example??''}/></label></>}
 {type==='code'&&<label>Ngôn ngữ<input name="language" defaultValue={item?.language??''}/></label>}
 <label>{type==='code'?'Đoạn mã':type==='basic'?'Mặt sau':'Giải thích (tùy chọn)'}<textarea className={type==='code'?'mono':''} name="back" required={type==='basic'||type==='code'} defaultValue={item?.back}/></label>
 <label>Chương<input name="chapter" defaultValue={item?.chapter??''}/></label>
 <label>Nhãn, cách nhau bằng dấu phẩy<input name="tags" defaultValue={item?.tags.join(', ')}/></label></>}
 </div>
 {error&&<p role="alert">{error}</p>}
 <button className={mode==='delete'?'primary confirmDelete':'primary'} type="submit">{mode==='delete'?'Xóa vĩnh viễn':'Lưu'}</button>
 </form></dialog>
 </section>
}
