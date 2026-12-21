import {registerPlugin} from '@capacitor/core'
import {useState} from 'react'
import {native} from './native'
import {checkWeb,newest,type Upgrade} from './updates'

const android=registerPlugin<{
 version():Promise<{code:number,name:string}>
 install(pkg:Upgrade):Promise<{permission:boolean}>
}>('NhoUpdate')

export function UpdatePanel(){
 const [status,say]=useState(''),[busy,lock]=useState(false)
 const [pkg,setPkg]=useState<Upgrade>(),[worker,setWorker]=useState<ServiceWorker>()
 async function run(){
  lock(true)
  try{
   if(worker){
    say('Đang áp dụng bản mới…')
    if(worker.state==='installed'||worker.state==='activating'){
     await new Promise<void>((resolve,reject)=>{
      const finish=()=>{clearTimeout(timer);worker.removeEventListener('statechange',changed)}
      const changed=()=>{if(worker.state==='activated'){finish();resolve()}}
      const timer=setTimeout(()=>{finish();reject(Error('Chưa thể áp dụng. Hãy đóng các thẻ Nhớ rồi mở lại.'))},15000)
      worker.addEventListener('statechange',changed)
      worker.postMessage({type:'SKIP_WAITING'})
     })
    }
    location.reload()
    return
   }
   if(pkg){
    say('Đang chuẩn bị bản cập nhật…')
    const result=await android.install(pkg)
    say(result.permission?'Nếu đồng ý, cho phép Nhớ cài bản cập nhật rồi quay lại bấm Cập nhật.':'Đã mở trình cài đặt. Chọn Cập nhật trên màn hình Android để hoàn tất.')
    return
   }
   if(!navigator.onLine)throw Error('Bạn đang ngoại tuyến. Hãy kết nối mạng rồi thử lại.')
   say('Đang kiểm tra…')
   if(native){
    const v=await android.version()
    const res=await fetch('https://api.github.com/repos/zeuskingpk/nho-learning/releases?per_page=100',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)})
    if(!res.ok)throw Error('Chưa truy cập được kênh cập nhật. Hãy thử lại sau.')
    const next=newest(await res.json(),v.code)
    setPkg(next)
    say(next?'Có bản '+next.code+' · '+(next.size/1048576).toFixed(1)+' MB. Nhớ sẽ tải và mở trình cài đặt Android.':'Bạn đang dùng bản mới nhất · '+v.name)
   }else{
    const next=await checkWeb()
    setWorker(next)
    say(next?'Đã tải bản mới. Lưu bài đang làm trước khi tải lại trang.':'Bạn đang dùng bản mới nhất.')
   }
  }catch(e){
   say(e instanceof Error&&/^[^A-Za-z]|^(Không|Chưa|Bạn|Gói|Tệp|Hãy|Bản)/.test(e.message)?e.message:'Chưa cập nhật được. Hãy kiểm tra kết nối và thử lại.')
  }finally{lock(false)}
 }
 return <section className="updatePanel">
  <button type="button" disabled={busy} className="primary" onClick={run}>{pkg?'Cập nhật Android':worker?'Cập nhật và tải lại':'Kiểm tra cập nhật'}</button>
  <p role="status">{status}</p>
  {native&&<details><summary>Chuyển từ Nhớ 1.1</summary>
   <p>Giữ ứng dụng cũ. Trong Nhớ 1.1, mở Cài đặt và xuất toàn bộ JSON. Trên bản mới chưa có dữ liệu, chọn bản sao đó trong phần Sao lưu và khôi phục bên dưới. Sau đó nhập gói Reading cá nhân nếu cần.</p>
   <p>Tệp sao lưu 1.1 không chứa vị trí học và đáp án lưu riêng của các bộ từ. Nếu đã bật đồng bộ ở bản cũ, hãy đồng bộ ngay ở đó trước khi kết nối bản mới với cùng kho riêng.</p>
  </details>}
 </section>
}
