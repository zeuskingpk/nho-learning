import {useState} from 'react'
import {Cloud,RefreshCw} from 'lucide-react'
import {connect,disconnect,syncNow,useStatus} from './autoSync'
import './auto.css'
export function AutoPanel(){
 const {enabled,last,busy,message}=useStatus()
 const [value,token]=useState('')
 const [warning,warn]=useState('')
 const [working,wait]=useState(false)
 async function run(fn:()=>Promise<unknown>){
  wait(true);warn('')
  try{await fn();token('')}catch(e){warn(e instanceof Error?e.message:'Không kết nối được.')}
  finally{wait(false)}
 }
 return <section className="autoPanel">
 <h3><Cloud size={20}/> Đồng bộ tiến độ</h3>
 <small role="status">{busy||working?'Đang kết nối…':enabled?last?'Lần gần nhất · '+new Date(last).toLocaleTimeString('vi-VN'):'Chờ đồng bộ':'Chưa bật trên thiết bị này'}</small>
 {(warning||message)&&<p role="alert">{warning||message}</p>}
 {enabled&&<div><button className="outline" disabled={working||busy} onClick={()=>run(syncNow)}><RefreshCw size={16}/>Đồng bộ ngay</button>
 <button disabled={working||busy} onClick={()=>run(disconnect)}>Ngắt kết nối</button></div>}
 <details open={!enabled}>
 <summary>{enabled?'Đổi token':'Kết nối web và ứng dụng'}</summary>
 <p>Trên mỗi máy, tạo một token GitHub với tên khác nhau chỉ cho kho riêng <b>zeuskingpk/nho-progress</b>. Chọn <b>Only select repositories</b>, chọn <b>nho-progress</b> và cấp <b>Contents · Read and write</b>.</p>
 <a href="https://github.com/settings/personal-access-tokens/new?name=Nho-progress&contents=write" target="_blank" rel="noreferrer">Tạo token trên GitHub ↗</a>
 <label>Token thiết bị<input value={value} autoCapitalize="none" spellCheck={false} autoComplete="off" type="password" placeholder="github_pat_…" onChange={e=>token(e.target.value)}/></label>
 <small>Chỉ bật trên máy cá nhân. Nhớ lưu token trên thiết bị này. Lịch sử học, đề đã làm, đáp án và vị trí học được gộp vào lịch sử Git của kho riêng. Ngắt kết nối sẽ xóa token trên máy và giữ dữ liệu đã đồng bộ.</small>
 <button className="primary" disabled={!value.trim()||busy||working} onClick={()=>run(()=>connect(value.trim()))}>{enabled?'Lưu token mới':'Bật đồng bộ tự động'}</button>
 </details>
 </section>
}
export function SyncState({open}:{open:()=>void}){
 const {enabled,busy,last,message}=useStatus()
 if(!enabled)return null
 return <button className="syncState" onClick={open}><Cloud size={16}/>{busy?'Đang đồng bộ…':message?'Chưa đồng bộ · Xem chi tiết':last?'Đã đồng bộ lúc '+new Date(last).toLocaleTimeString('vi-VN'):'Chờ đồng bộ'}</button>
}
