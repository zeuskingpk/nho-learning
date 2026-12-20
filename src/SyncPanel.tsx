import {useState} from 'react'
import {snapshotAll,restore} from './db'
import {combine,github} from './sync'
import type {Backup} from './schema'
export function SyncPanel({theme,finish}:{theme:string,finish:(theme:string)=>void}){
 const [repo,setRepo]=useState(''),[token,setToken]=useState('')
 const [info,set]=useState<{sha:string,remote?:Backup,local:Backup}>()
 const [prefer,choose]=useState(false),[busy,lock]=useState(false),[message,tell]=useState('')
 const [preview,show]=useState<Backup>()
 async function run(commit=false){
 lock(true);tell('')
 try{
 const api=github(repo.trim(),token)
 const local=await snapshotAll(theme)
 if(!commit){
 const {sha,data:remote}=await api.read()
 set({sha,remote,local});show(remote?combine(local,remote,prefer):local)
 }else if(info&&preview){
 if(JSON.stringify({...local,at:''})!==JSON.stringify({...info.local,at:''}))throw Error('Dữ liệu máy đã thay đổi. Hãy xem trước lại.')
 await api.write(preview,info.sha)
 await restore(preview)
 setToken('');finish(theme)
 }
 }catch(e){tell(e instanceof Error?e.message:'Chưa đồng bộ được.');set(undefined);show(undefined)}
 finally{lock(false)}
 }
 return <details className="sync"><summary>Đồng bộ GitHub riêng tư</summary>
 <small>Chỉ dùng kho riêng dành cho Nhớ. Cấp token giới hạn một kho với quyền đọc và ghi Contents. Token chỉ giữ trong bộ nhớ khi mở cài đặt.</small>
 <fieldset disabled={busy} onChange={()=>{set(undefined);show(undefined);tell('')}}>
 <label>Kho riêng<input value={repo} placeholder="ten-ban/nho-data" onChange={e=>setRepo(e.target.value)}/></label>
 <label>Token GitHub<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)}/></label>
 <label>Khi trùng học liệu, lịch, hạn mức hoặc kế hoạch<select value={prefer?'remote':'local'} onChange={e=>choose(e.target.value==='remote')}><option value="local">Ưu tiên máy này</option><option value="remote">Ưu tiên kho riêng</option></select></label>
 </fieldset>
 <small>Gộp lịch sử theo ID. Mục chỉ có ở một bên sẽ được giữ, kể cả mục đã xóa ở máy khác. Kế hoạch mục tiêu lấy nguyên từ bên ưu tiên. Dừng hẹn giờ trước khi đồng bộ.</small>
 <button disabled={busy||!token||!repo} className="outline" onClick={()=>run()}>Xem trước đồng bộ</button>
 {preview&&<><p>{info?.remote?'Sau khi gộp':'Tạo bản sao mới'} · {preview.entries.length} mục · {preview.events.length} hoạt động · {preview.slots?.length||0} lịch học.</p>
 <small>Dữ liệu cá nhân trong JSON sẽ được lưu trong lịch sử Git của {repo}. Không bao gồm token hoặc tệp âm thanh.</small>
 <button disabled={busy} className="primary" onClick={()=>run(true)}>Ghi lên kho riêng và cập nhật máy</button></>}
 <small role="status">{busy?'Đang kết nối…':message}</small></details>
}
