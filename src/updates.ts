export type Upgrade={code:number,digest:string,size:number}
export function newest(data:unknown,current:number){
 if(!Array.isArray(data))throw Error('Không đọc được danh sách phiên bản.')
 let best:Upgrade|undefined
 let found=false
 for(const release of data){
  if(!release||release.draft||release.prerelease||!Array.isArray(release.assets))continue
  for(const a of release.assets){
   const match=/^Nho-Android-([1-9]\d{0,9})\.apk$/.exec(a?.name)
   if(!match||a.state!=='uploaded')continue
   const code=Number(match[1])
   if(release.tag_name!=='android-'+code||code>2100000000)continue
   found=true
   if(code<=current||code<=(best?.code??0))continue
   if(!/^sha256:[a-f0-9]{64}$/.test(a.digest)||!Number.isSafeInteger(a.size)||a.size<=0||a.size>100*1024*1024)
    throw Error('Gói cập nhật chưa đủ thông tin xác minh. Hãy thử lại sau.')
   best={code,digest:a.digest.slice(7),size:a.size}
  }
 }
 if(!found)throw Error('Chưa có bản Android nào được phát hành qua kênh cập nhật này.')
 return best
}

export async function checkWeb(){
 const reg=await navigator.serviceWorker?.getRegistration()
 if(!reg?.active)throw Error('Chưa thể kiểm tra trên trình duyệt này. Hãy mở lại sau khi trang tải xong.')
 if(reg.waiting)return reg.waiting
 const updated=reg.installing?reg:await reg.update()
 const worker=updated.waiting||updated.installing
 if(!worker)return
 if(worker.state==='installing'){
  await new Promise<void>((resolve,reject)=>{
   const done=()=>{clearTimeout(timer);worker.removeEventListener('statechange',changed)}
   const changed=()=>{if(worker.state!=='installing'){done();resolve()}}
   const timer=setTimeout(()=>{done();reject(Error('Đang tải bản mới. Hãy kiểm tra lại sau.'))},60000)
   worker.addEventListener('statechange',changed)
  })
 }
 if(worker.state==='redundant')throw Error('Không tải đủ bản mới. Hãy kiểm tra lại kết nối.')
 return worker
}
