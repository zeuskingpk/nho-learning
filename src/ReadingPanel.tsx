import {useState} from 'react'
import {db,exportAll} from './db'
import {checkedReading,readingKey,type Reading} from './reading'

export function ReadingPanel({theme,installed,close}:{theme:string,installed:boolean,close:()=>void}){
 const [pending,set]=useState<Reading>()
 const [busy,lock]=useState(false)
 const [note,tell]=useState('')
 async function choose(file?:File){
  set(undefined);tell('')
  if(!file)return
  lock(true)
  try{
   if(file.size>12_000_000)throw Error('Tệp quá lớn. Chọn gói Reading v1 dưới 12 MB.')
   const b=await checkedReading(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))
   set(b)
  }catch(e){tell(e instanceof SyntaxError?'Tệp JSON sai cú pháp.':(e as Error).message)}
  finally{lock(false)}
 }
 async function commit(){
  if(!pending)return
  lock(true)
  try{
   await db.transaction('rw',db.entries,db.meta,async()=>{
    const ids=new Set((await db.entries.toCollection().primaryKeys()).map(([k,id])=>k+':'+id))
    if(pending.entries.some(e=>ids.has(e.kind+':'+e.data.id)))throw Error('Có mã trùng với kho cá nhân. Đã dừng để giữ dữ liệu của bạn.')
    await db.meta.add({id:readingKey,value:JSON.stringify(pending)})
   })
   set(undefined);tell('Đã nhận đủ 44 bài cũ. Bạn có thể học ngoại tuyến.')
  }catch(e){tell((e as Error).message.startsWith('Có mã')?(e as Error).message:'Không thể nhập. Hãy kiểm tra dung lượng hoặc gói đã có.')}
  finally{lock(false)}
 }
 return <section className="transfer readingPanel">
 <h3>Nhập học liệu Reading</h3>
 <small>{installed?'Đã có đủ 83 bài và đề trên thiết bị này. Gói cá nhân không tự đồng bộ.':'Có sẵn 49 bài và đề. Nhập tệp Nho-Reading-CaNhan-v1.json để mở đủ 83 mục. Trong gói có 10 bài nền tảng đã tích hợp. Tệp chỉ được lưu trên máy này.'}</small>
 <button disabled={busy} className="outline" onClick={async()=>{
  lock(true)
  try{await exportAll(theme);tell('Đã xuất bản sao. Hãy kiểm tra thư mục tải xuống.')}
  catch(e){tell((e as Error).message)}
  finally{lock(false)}
 }}>Sao lưu đầy đủ</button>
 {!installed&&<label className="file">Chọn tệp Reading JSON<input disabled={busy} type="file" accept=".json,application/json" onChange={e=>{choose(e.target.files?.[0]);e.target.value=''}}/></label>}
 {pending&&!installed&&<><p>44 bài · 837 thẻ · 384 câu trắc nghiệm · 462 câu nối nghĩa · 469 câu điền từ. Giữ nguyên lịch ôn, thẻ cá nhân và điểm cũ.</p>
 <button disabled={busy} className="primary" onClick={commit}>Nhập 44 bài Reading</button></>}
 {installed&&<button className="primary" onClick={close}>Mở lộ trình</button>}
 <small role="status">{busy?'Đang xử lý…':note}</small></section>
}
