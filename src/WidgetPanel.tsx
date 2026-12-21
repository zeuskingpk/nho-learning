import {useState} from 'react'
import {Layers,CalendarDays,Plus} from 'lucide-react'
import {native,study} from './native'
import './widgetPanel.css'

const widgets=[
 {kind:'flash',name:'Thẻ từ hôm nay',description:'Chạm để xem nghĩa. Hết thẻ, xem mục tiêu và chuỗi ngày học.',Icon:Layers},
 {kind:'schedule',name:'Lịch học gần nhất',description:'Xem môn và giờ học từ Lịch tuần.',Icon:CalendarDays}
] as const

export function WidgetPanel(){
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 if(!native)return null
 async function pin({kind,name}:typeof widgets[number]){
  if(busy)return
  setBusy(true)
  const manual='Nhấn giữ chỗ trống trên màn hình chính → Tiện ích → Nhớ → '+name+'.'
  try{
   const {requested}=await study.pinWidget({kind})
   setMessage(requested
    ?'Đã gửi yêu cầu thêm “'+name+'”. Nếu Android hỏi, chọn Thêm. Nếu không thấy widget, hãy thêm thủ công. '+manual
    :'Máy chưa hỗ trợ thêm trực tiếp. '+manual)
  }catch{
   setMessage('Không mở được yêu cầu thêm widget. '+manual)
  }finally{setBusy(false)}
 }
 return <section className="widgetPanel" aria-labelledby="pin-title">
  <h3 id="pin-title">Thêm widget vào màn hình chính</h3>
  {widgets.map(w=><button type="button" key={w.kind} disabled={busy}
    aria-label={'Thêm widget '+w.name+' vào màn hình chính'} onClick={()=>pin(w)}>
    <w.Icon size={22} aria-hidden="true"/>
    <span>{w.name}<small>{w.description}</small></span>
    <strong><Plus size={15} aria-hidden="true"/>Thêm</strong>
  </button>)}
  <small role="status">{message}</small>
 </section>
}
