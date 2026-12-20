import {readingKey,validateArchive,type Reading} from './reading'
import {Flip} from './Flip'
import {useEffect,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {db} from './db'
import {record} from './schema'
import research from './research.json'
import './study.css'

type Course=[string,string,number[],number]
type Book=[string,string,number]
const catalog=research.sheets.MASTER_CATALOG
const local=import.meta.env.DEV
const url=(file:string)=>import.meta.env.BASE_URL+file
async function read<T,>(file:string):Promise<T>{
 if(file.startsWith('study/')){
  const row=await db.meta.get('study:archive')
  if(!row)throw Error('Chưa có thư viện.')
  return JSON.parse(row.value)[file.slice(6)]
 }
 const response=await fetch(url(file))
 if(!response.ok)throw Error()
 return response.json()
}
function useFile<T,>(file:string){
 const [data,set]=useState<T>()
 const [failed,fail]=useState(false)
 useEffect(()=>{
  let active=true
  read<T>(file).then(v=>{if(active)set(v)}).catch(()=>{if(active)fail(true)})
  return ()=>{active=false}
 },[file])
 return {data,failed}
}
function Pending({failed}:{failed:boolean}){
 return failed?<p role="alert">Chưa mở được dữ liệu. Hãy kiểm tra kết nối và tải lại trang.</p>:<p>Đang mở…</p>
}
function LibraryImport(){
 const [note,tell]=useState('')
 async function load(file?:File){
  if(!file)return
  try{
   if(file.size>6000000)throw Error()
   const value=await file.text()
   await validateArchive(value)
   await db.meta.add({id:'study:archive',value})
   location.reload()
  }catch{tell('Kiểm tra dung lượng và chọn đúng tệp thư viện bổ sung gốc.')}
 }
 return <article><h2>Thư viện bổ sung</h2>
 <p>Để dùng lại 8 bộ tài liệu tham khảo, chọn Nho-Thu-vien-bo-sung.json trên máy. Các thẻ đã lưu trước đây vẫn ở Bộ thẻ.</p>
 <label className="file">Chọn thư viện bổ sung<input type="file" accept=".json" onChange={e=>load(e.target.files?.[0])}/></label>
 <p role="status">{note}</p><Link to="/lo-trinh">Về lộ trình Reading</Link></article>
}
export function Study(){
 const [params]=useSearchParams()
 const {data,failed}=useFile<Course[]>('study/courses.json')
 const id=params.get('set')
 const selected=data?.find(c=>c[0]===id)
 return <section className="study">
 <div className="tools"><Link to={id?'/thu-vien':'/'}>← {id?'Chọn bài khác':'Hôm nay'}</Link></div>
 {failed?<LibraryImport/>:!data?<Pending failed={false}/>:selected?<Lesson key={id} course={selected}/>:local&&id==='ell'?<Ell/>:local&&id==='dict'?<Dictionary/>:local&&id==='books'?<Books/>:local&&id==='audio'?<AudioLesson/>:<>
 <h2>Chọn nội dung học</h2>
 <p>Học thử từng thẻ hoặc lưu nhóm 10 thẻ vào Ôn tập. Các bộ có thể trùng từ.</p>
 <div className="courseList">
 {data.map(([key,title,,count])=><Link key={key} to={'?set='+key}>{title}<small>{count.toLocaleString('vi')} mục →</small></Link>)}
 {local&&<><Link to="?set=dict">Từ điển Anh–Việt<small>IPA Anh, Mỹ →</small></Link><Link to="?set=ell">Hội thoại ELLLO<small>Tiếng Anh A1 →</small></Link><Link to="?set=audio">Nghe và chép chính tả<small>LibriSpeech →</small></Link>
 <Link to="?set=books">Sách và đề mẫu<small>PDF trên máy →</small></Link></>}
 </div></>}
 {!id&&<a href="./study/credits.md" target="_blank" rel="noreferrer">Ghi công và giấy phép</a>}
 </section>
}
type AnnaWord=[number,string,string,string,string,string,string]
function useAnnaWord(key:string){
 const [lookup,set]=useState<Record<string,AnnaWord>>({})
 useEffect(()=>{
  db.meta.get(readingKey).then(row=>{
   if(!row)return
   const b:Reading=JSON.parse(row.value)
   const items:Record<string,AnnaWord>={}
   for(const p of b.practice)for(const word of p.words)items[word[0].toLowerCase()]=[Number(p.id.slice(1)),...word]
   set(items)
  }).catch(()=>{})
 },[])
 return Object.hasOwn(lookup,key.toLowerCase())?lookup[key.toLowerCase()]:undefined
}
function Lesson({course:[id,title,refs,count]}:{course:Course}){
 const {data,failed}=useFile<string[][]>('study/'+id+'.json')
 const [i,go]=useState(()=>{try{const n=Number(sessionStorage.getItem('study-'+id));return Number.isInteger(n)&&n>=0&&n<count?n:0}catch{return 0}}),[open,flip]=useState(false),[msg,say]=useState(''),[q,search]=useState('')
 const pair=id==='pairs',grammar=id==='grammar',words=!pair&&!grammar
 const preferred=useAnnaWord(data?.[i]?.[0]||"")
 const start=Math.floor(i/10)*10
 function move(n:number){try{sessionStorage.setItem("study-"+id,String(n))}catch{}go(n);flip(false);say('')}
 if(!data)return <Pending failed={failed}/>
 const [front,back,tag,en,vi,credit]=data[i]
 const matches=q.trim()?data.map(([w],j)=>({w,j})).filter(({w})=>w.toLowerCase().includes(q.trim().toLowerCase())).slice(0,12):[]
 async function add(){
  if(!data)return
  try{
   const deck='study-v1-'+id
   const entries=data.slice(start,start+10).map(([front,back,tag,en,vi,credit],j)=>record.parse({kind:'cards',deck,data:{
    id:deck+'-'+(start+j),type:'basic',front,back:[back,pair?'':tag,en,vi].filter(Boolean).join('\n'),tags:[title],
    source:[title,pair?tag:credit,words?'https://vi.wiktionary.org/wiki/'+encodeURIComponent(front):'',...refs.map(n=>catalog[n][7])].filter(Boolean).join(' · '),
    license:pair?'CC BY 2.0 FR':grammar?'CEFR-J • Tono Laboratory TUFS':'Theo thành phần · CC BY-SA 4.0, CC BY 4.0, MIT, CEFR-J, CC BY 2.0 FR · study/credits.md'
   }}))
   const added=await db.transaction('rw',db.decks,db.entries,db.meta,async()=>{
    const existing=await db.entries.bulkGet(entries.map(e=>[e.kind,e.data.id] as [string,string]))
    const fresh=entries.filter((_,j)=>!existing[j])
    if(!fresh.length)return 0
    if(!await db.decks.get(deck))await db.decks.add({id:deck,name:title,subject:'Học liệu',deadline:''})
    if(!await db.meta.get('since'))await db.meta.put({id:'since',value:new Date().toISOString()})
    await db.entries.bulkAdd(fresh)
    return fresh.length
   })
   say(added?'Đã thêm '+added+' thẻ.':'Nhóm này đã có trong Bộ thẻ.')
  }catch{say('Không lưu được. Kiểm tra dung lượng thiết bị.')}
 }
 return <>
 <h2>{title}</h2>
 <small>{grammar?'Đoán dạng câu hoặc mã phân loại CEFR-J.':'Dữ liệu ghép tự động, chưa duyệt từng nghĩa và bản dịch. '+(pair?'':'Một số thẻ chỉ kiểm tra từ loại. Ví dụ có thể dùng nghĩa khác.')}</small>
 <input type="search" value={q} placeholder="Tìm trong bài…" aria-label="Tìm trong bài" onChange={e=>search(e.target.value)}/>
 {q.trim()&&(matches.length?matches.map(({w,j})=><button key={j} onClick={()=>{move(j);search('')}}>{j+1} · {w}</button>):<p>Chưa tìm thấy.</p>)}
 <article>
 <small>{i+1} / {count} · {grammar?'Nhận diện cấu trúc':pair?'Dịch sang tiếng Việt':back.startsWith('Từ loại')?'Đoán từ loại':'Bạn nhớ nghĩa nào?'}</small>
 <Flip key={i} open={open} turn={flip} front={<><b>{front}</b>{words?tag:''}</>} back={<><b>{words&&preferred?preferred[2]:back}</b>{en}<span>{vi}</span></>}/>
 </article>
 <Nav i={i} count={count} move={move}/>
 <button className="outline" onClick={add}>Thêm thẻ {start+1}–{Math.min(start+10,count)} vào Ôn tập</button>
 <div role="status">{msg}{msg&&<Link to="/on-tap?tab=s%3AH%E1%BB%8Dc%20li%E1%BB%87u">Mở Ôn tập →</Link>}</div>
 </>
}
function Nav({i,count,move}:{i:number,count:number,move:(n:number)=>void}){
 return <div className="studyNav">
 <button disabled={!i} onClick={()=>move(i-1)}>← Trước</button>
 <select aria-label="Chọn nhóm" value={Math.floor(i/10)} onChange={e=>move(+e.target.value*10)}>
 {Array.from({length:Math.ceil(count/10)},(_,j)=><option key={j} value={j}>{j*10+1}–{Math.min(count,j*10+10)}</option>)}</select>
 <button onClick={()=>move((i+1)%count)}>{i+1===count?'Từ đầu':'Tiếp →'}</button>
 </div>
}
function Books(){
 const {data,failed}=useFile<Record<string,Book[]>>('private/books.json')
 const [params]=useSearchParams()
 const [q,search]=useState(params.get("q")||"")
 if(!data)return <Pending failed={failed}/>
 return <><h2>{Object.values(data).flat().length} tài liệu PDF</h2>
 <p>Bản đọc cá nhân trên máy. Giữ nguyên bản quyền từng tài liệu. Đề mẫu ETS mở dưới dạng PDF.</p>
 <input type="search" aria-label="Tìm PDF" placeholder="Tìm tên tài liệu, môn học…" value={q} onChange={e=>search(e.target.value)}/>
 {Object.entries(data).map(([k,files])=>{
 const title=catalog[+k][3]
 const list=files.filter(([,name])=>(title+' '+name).toLowerCase().includes(q.trim().toLowerCase()))
 return !!list.length&&<details key={k} open={!!q}><summary>{title} · {list.length}</summary>
 {+k===15&&[5,6,7,9,12,13,14,25,32].map((page,j)=><a key={page} href={url("private/"+list[0][0]+"#page="+page)} target="_blank" rel="noreferrer">{j<7?"Part "+(j+1):j===7?"Bản chép":"Đáp án"} · trang {page} ↗</a>)}
 {list.map(([file,name,n])=><a key={file} href={url("private/"+file)} target="_blank" rel="noreferrer">{name} · {n} trang</a>)}
 </details>})}</>
}
function AudioLesson(){
 const {data,failed}=useFile<string[][]>('private/audio.json')
 const [i,go]=useState(0),[open,show]=useState(false),[answer,set]=useState('')
 if(!data)return <Pending failed={failed}/>
 const [file,text]=data[i]
 const clean=(s:string)=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/ +/g,' ')
 return <><h2>Nghe chép chính tả</h2>
 <article><small>Đoạn {i+1} / {data.length}</small>
 <audio key={file} controls src={url('private/'+file)}/>
 <textarea placeholder="Gõ câu vừa nghe…" aria-label="Câu vừa nghe" value={answer} onChange={e=>set(e.target.value)}/>
 {open?<p>{answer&&(clean(answer)===clean(text)?'Khớp với bản chép.':'Hãy đối chiếu câu của bạn.')}<br/>{text}</p>:<button className="primary" onClick={()=>show(true)}>Xem bản chép</button>}</article>
 <Nav i={i} count={data.length} move={n=>{go(n);show(false);set('')}}/>
 <small>LibriSpeech · Panayotov và cộng sự · {file} · chọn đoạn nguyên bản</small>
 
 <details><summary>Phát âm “phoneme” · DroEsperanto · phạm vi công cộng</summary><audio controls src={url('private/phoneme.ogg')}/></details></>
}
type Definition={us?:string,uk?:string,vi?:string[],en?:string[],cmu?:string[],ud?:Record<string,number>}
function Dictionary(){
 const [params]=useSearchParams()
 const [q,set]=useState(params.get('w')||'')
 const word=q.toLowerCase().trim()
 const group=/^[a-z]/.test(word)?word[0]:'other'
 return <><h2>Tra từ trên máy</h2>
 <input aria-label="Từ tiếng Anh" type="search" placeholder="Nhập từ tiếng Anh…" value={q} onChange={e=>set(e.target.value)}/>
 {word&&<Lookup key={group} group={group} word={word} choose={set}/>}
 <details><summary>Nguồn từ điển</summary>
 <p>Nghĩa và phát âm ghép theo cách viết. Số lần gặp từ loại được đếm trong UD English EWT, không đại diện cho tần suất chung.</p>
 
 <p>IPA Anh theo ipacards · GPL 3.0. Thống kê UD English EWT · Stanford, CC BY-SA 4.0.</p></details></>
}
function Lookup({group,word,choose}:{group:string,word:string,choose:(s:string)=>void}){
 const preferred=useAnnaWord(word)
 const {data,failed}=useFile<Record<string,Definition>>('private/lex/'+group+'.json')
 if(!data)return <Pending failed={failed}/>
 const d=Object.hasOwn(data,word)?data[word]:undefined
 return <>{preferred&&<article><Link to={'/khoa-f?bai='+preferred[0]}>Cô Nhung Anna · Test {preferred[0]} →</Link><h2>{preferred[1]}</h2><p>{preferred[2]}</p><p>{preferred[3]} {preferred[4]}</p>{preferred[5]}<br/>{preferred[6]}</article>}{d?<article><h2>{word}</h2>
 {d.uk&&<p>Anh · {d.uk}</p>}{d.us&&<p>Mỹ · {d.us}</p>}
 {d.cmu&&<small>CMU · {d.cmu.join(' / ')}</small>}
 {d.vi?.map((g,j)=><p key={j}>{g}</p>)}
 {d.en&&<details open={!d.vi}><summary>Định nghĩa tiếng Anh</summary>{d.en.map((g,j)=><p key={j}>{g}</p>)}</details>}
 {d.ud&&<small>UD · {Object.entries(d.ud).map(([k,n])=>k+' '+n).join(' · ')}</small>}
 
 </article>:!preferred&&<p>Chưa có mục khớp hoàn toàn.</p>}
 {Object.keys(data).filter(k=>k.startsWith(word)&&k!==word).sort((a,b)=>a.length-b.length).slice(0,8).map(k=><button key={k} onClick={()=>choose(k)}>{k}</button>)}</>
}
function Ell(){
 const {data,failed}=useFile<[string,string,string,string[]][]>('private/ell.json')
 const [i,go]=useState(0)
 if(!data)return <Pending failed={failed}/>
 const [title,file,source,lines]=data[i]
 return <><h2>Hội thoại A1 · ELLLO</h2>
 <select style={{width:'100%'}} aria-label="Chọn bài hội thoại" value={i} onChange={e=>go(+e.target.value)}>
 {data.map(([name],j)=><option key={j} value={j}>{j+1} · {name}</option>)}</select>
 <article key={i}><h2>{title}</h2>
 {file?<audio controls src={url('private/'+file)}/>:<small>Nghe trên trang gốc của ELLLO.</small>}
 <details><summary>Đọc lời thoại</summary>{lines.map((line,j)=><p key={j}>{line}</p>)}</details>
 
 <small>Trích hội thoại để tự học, không dùng thương mại. Kiểm tra bản gốc nếu có chỗ thiếu.</small>
 </article><Nav i={i} count={data.length} move={go}/></>
}
