import {SyncPanel} from './SyncPanel'
import {useMemo,useState} from 'react'
import {type Deck} from './schema'
import {save,restore,readBackup,exportAll,type Store} from './db'
import {parseFile,preview,label} from './import'
import {Download,FileUp} from 'lucide-react'

export function Importer({store,done,target}:{store:Store,done:(msg:string)=>void,target?:string}){
 const [file,set]=useState<Record<string,unknown>>({})
 const [error,report]=useState('')
 const [deck,select]=useState('')
 const [name,rename]=useState('')
 const [subject,assign]=useState('Chung')
 const [update,toggle]=useState(false)
 const [busy,lock]=useState(false)
 const [newId]=useState(()=>crypto.randomUUID())
 const result=useMemo(()=>preview(file,deck||newId,store.entries),[file,deck,newId,store.entries])
 const {fresh,updates,errors,skipped}=result
 const rows=update?[...fresh,...updates]:fresh
 async function load(f?:File){
   if(!f)return
   report('');set({});toggle(false);lock(true)
   try{
     const obj=parseFile(f.name,await f.text())
     const title=String(obj.deck||'').trim()
     rename(title)
     select(target||store.decks.find(d=>d.name===title)?.id||'')
     set(obj)
   }catch(e){report((e as Error).message)}finally{lock(false)}
 }
 async function commit(){
   lock(true)
   try{
    const newDeck:Deck|undefined=file.cards&&!deck?{id:newId,name:name.trim(),subject:subject.trim(),deadline:''}:undefined
    await save(rows,newDeck)
    done('Đã lưu '+rows.length+' mục vào kho học liệu.')
   }catch{report('Không lưu được. Hãy kiểm tra dung lượng và bộ thẻ.')}finally{lock(false)}
 }
 return <div className="transfer importer">
  <div className="importBody">
  {!file.schema&&<div className="fileGuide">
   <p><b>JSON</b> cho từ vựng, ngữ pháp, TOEIC và bộ thẻ.</p>
   <p><b>CSV, TSV hoặc TXT</b> cho bộ thẻ. Mỗi dòng là một thẻ, hai mặt cách nhau bằng dấu phẩy hoặc Tab.</p>
  </div>}
  <label className="file"><FileUp/>Chọn tệp học liệu<input type="file" disabled={busy} accept=".json,.csv,.tsv,.txt" onChange={e=>{load(e.target.files?.[0]);e.target.value=''}}/></label>
  {error&&<p role="alert">{error}</p>}
  {!!file.schema&&<>
    {!!file.cards&&<>
     <label>Bộ thẻ đích<select value={deck} onChange={e=>select(e.target.value)}>
       <option value="">Tạo bộ mới</option>{store.decks.map(d=><option key={d.id} value={d.id}>{d.subject} · {d.name}</option>)}
     </select></label>
     {!deck&&<div className="deckFields"><label>Tên bộ<input value={name} onChange={e=>rename(e.target.value)}/></label>
      <label>Môn học<input value={subject} onChange={e=>assign(e.target.value)}/></label></div>}
    </>}
    <h3>Xem trước</h3>
    <div className="importCounts" role="status">
     <div><strong>{fresh.length}</strong>Mới</div><div><strong>{skipped}</strong>Trùng</div>
     <div><strong>{updates.length}</strong>Thay đổi</div><div className={errors.length?'hasErrors':''}><strong>{errors.length}</strong>Lỗi</div>
    </div>
    {!!updates.length&&<label className="check"><input type="checkbox" checked={update} onChange={e=>toggle(e.target.checked)}/>Cập nhật các ID đã có{file.cards?' và chuyển sang bộ đích nếu khác bộ':''}</label>}
    <div className="preview">
     {errors.map((s,i)=><div role="alert" key={i}>{s}</div>)}
     {[...updates,...fresh].map((e,i)=><details key={i}><summary>{i<updates.length?'Cập nhật':'Mới'} · {label(e)}</summary><pre>{JSON.stringify(e.data,null,2)}</pre></details>)}
    </div>
  </>}
  </div>
  {!!file.schema&&<button disabled={busy||!rows.length||!!file.cards&&!deck&&(!name.trim()||!subject.trim())} className="primary" onClick={commit}>
   {rows.length?'Nhập '+rows.length+' mục':updates.length?'Chưa chọn cập nhật':skipped&&!errors.length?'Tất cả mục đều trùng':'Không có mục để nhập'}
  </button>}
 </div>
}
export function BackupPanel({store,theme,finish}:{store:Store,theme:string,finish:(t:string)=>void}){
 const [pending,set]=useState<Awaited<ReturnType<typeof readBackup>>>()
 const [note,tell]=useState('')
 async function read(file?:File){
  set(undefined);tell('')
  if(!file)return
  try{set(await readBackup(JSON.parse(await file.text())))}catch(e){tell(e instanceof SyntaxError?'JSON sai cú pháp':(e as Error).message)}
 }
 return <div className="transfer backup">
 <h3>Sao lưu và khôi phục</h3>
 <small>{store.last?'Bản sao gần nhất · '+new Date(store.last).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Chưa có bản sao lưu'}</small>
 <button className="outline" onClick={async()=>{try{await exportAll(theme);tell('Hãy kiểm tra tệp JSON trong thư mục tải xuống.')}catch(e){tell((e as Error).message)}}}><Download size={18}/>Xuất toàn bộ JSON · v2</button>
 <label className="file">Chọn bản sao để khôi phục<input type="file" accept=".json" onChange={e=>{read(e.target.files?.[0]);e.target.value=''}}/></label>
 {pending&&<>
  {pending.extra?<p>Bản đầy đủ gồm {pending.data.decks.length} bộ thẻ, {pending.extra.organizer?.length??0} việc và ghi chú, {pending.data.events.length} sự kiện, {Object.keys(pending.extra.progress.quizzes).length} bài tập lưu riêng{pending.extra.course?' và gói Reading':''}. Chỉ khôi phục trên hồ sơ trống.</p>:<p>Bản sao gồm {pending.data.decks.length} bộ và {pending.data.entries.length} mục. Khôi phục sẽ thay kho, mục tiêu, hạn mức và giao diện. Phiên tập trung hiện tại sẽ dừng và được lưu. Lịch sử học được gộp theo ID. Hãy xuất bản sao trước nếu cần.</p>}
  <button className="primary" onClick={async()=>{try{await restore(pending.data,pending.extra);finish(pending.data.theme)}catch(e){tell((e as Error).message)}}}>Xác nhận khôi phục</button>
 </>}
 <small role="status">{note}</small>
 {store.timer?<small>Dừng và lưu hẹn giờ để đồng bộ GitHub.</small>:<SyncPanel theme={theme} finish={()=>finish('sync')}/>} 
 </div>
}
