import {checkBackup,key} from './import'
import type {Backup} from './schema'
export function combine(local:Backup,remote:Backup,preferRemote:boolean){
 const [base,chosen]=preferRemote?[local,remote]:[remote,local]
 const union=<T,>(a:T[],b:T[],id:(v:T)=>string)=>Array.from(new Map([...a,...b].map(v=>[id(v),v])).values())
 const events=new Map(local.events.map(e=>[e.id,e]))
 for(const e of remote.events){
  const old=events.get(e.id)
  if(old&&JSON.stringify(old)!==JSON.stringify(e))throw Error('Lịch sử trùng ID nhưng khác nội dung. Đã dừng đồng bộ.')
  events.set(e.id,e)
 }
 return checkBackup({...chosen,at:local.at,theme:local.theme,since:[local.since||local.at,remote.since||remote.at].sort()[0],
 events:Array.from(events.values()),entries:union(base.entries,chosen.entries,key),
 decks:union(base.decks,chosen.decks,d=>d.id),slots:union(base.slots??[],chosen.slots??[],s=>s.id),
 favorites:Array.from(new Set([...(local.favorites??[]),...(remote.favorites??[])])),
 limits:union(base.limits??[],chosen.limits??[],l=>l.subject),plan:chosen.plan??base.plan})
}
export function github(repo:string,token:string){
 if(!/^[a-z\d-]+\/[a-z\d_.-]+$/i.test(repo)||repo.endsWith('/.')||repo.endsWith('/..')||!token.trim())throw Error('Nhập tên chủ sở hữu/kho và token.')
 const url='https://api.github.com/repos/'+repo
 const path='/contents/nho.backup.json'
 async function request(suffix:string,body?:string){
 const r=await fetch(url+suffix,{method:body?'PUT':'GET',redirect:'error',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+token.trim(),Accept:'application/vnd.github+json','Content-Type':'application/json'},body})
 if(r.status===404&&suffix&&!body)return null
 if(!r.ok)throw Error(r.status===409||r.status===422?'Kho đã thay đổi. Hãy xem trước lại.':'GitHub trả mã '+r.status+'. Kiểm tra kho và quyền Contents.')
 return r.json()
 }
 async function verify(){
 const info=await request('')
 if(info.private!==true||info.visibility!=='private')throw Error('Chỉ đồng bộ với kho GitHub riêng tư.')
 }
 return {
 async read(){
 await verify()
 const file=await request(path)
 if(!file)return {sha:'',data:undefined}
 if(file.type!=='file'||!file.sha||!file.content)throw Error('Tệp không hợp lệ hoặc lớn hơn 1 MB. Dùng sao lưu JSON.')
 const bytes=Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))
 return {sha:String(file.sha),data:checkBackup(JSON.parse(new TextDecoder().decode(bytes)))}
 },
 async write(data:Backup,sha:string){
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 if(bytes.length>1000000)throw Error('Bản sao vượt 1 MB. Hãy dùng sao lưu JSON.')
 await verify()
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 await request(path,JSON.stringify({message:'Nhớ · Đồng bộ học liệu',content:btoa(raw),sha:sha||undefined}))
 }
 }
}
