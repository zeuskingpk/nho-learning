import Dexie from 'dexie'
import {progressFile,type ProgressFile} from './progressMerge'

const vault=new Dexie('nho-device')
vault.version(1).stores({access:'id'})
const table=vault.table<{id:string,key:CryptoKey,iv:Uint8Array<ArrayBuffer>,data:ArrayBuffer},string>('access')
export async function credentials(){
 const row=await table.get('progress')
 if(!row)return ''
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},row.key,row.data))
}
export async function saveAccess(token:string){
 if(!token){await table.clear();return}
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(token))
 await table.put({id:'progress',iv,data,key})
}
export class Changed extends Error {}
const path='/contents/learning-v1.json.gz'
export function cloud(token:string){
 async function send(suffix:string,body?:string){
  const response=await fetch('https://api.github.com/repos/zeuskingpk/nho-progress'+suffix,{
   method:body?'PUT':'GET',body,redirect:'error',cache:'no-store',credentials:'omit',
   signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'}
  })
  if(suffix&&!body&&response.status===404)return null
  if(body&&[409,422].includes(response.status))throw new Changed()
  if(!response.ok)throw Error('GitHub '+response.status+' · Kiểm tra mạng, hạn token và quyền Contents đọc, ghi của nho-progress.')
  return response.json()
 }
 async function verify(){
  const repo=await send('')
  if(repo.id!==1504269131||repo.private!==true||repo.visibility!=='private')throw Error('Dừng đồng bộ vì kho tiến độ không còn đúng hoặc không còn riêng tư.')
 }
 return {
  verify,
  async read(){
   await verify()
   const file=await send(path)
   if(!file)return {sha:'',data:undefined}
   if(!file.sha||!file.content||file.type!=='file')throw Error('Không đọc được tệp tiến độ hoặc tệp đã vượt giới hạn. Dữ liệu máy vẫn còn.')
   const bytes=Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
   const parsed=progressFile.safeParse(await new Response(stream).json())
   if(!parsed.success)throw Error('Tệp tiến độ không đúng định dạng. Đã dừng đồng bộ.')
   return {sha:String(file.sha),data:parsed.data}
  },
  async write(data:ProgressFile,sha:string){
   const stream=new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))
   const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
   if(bytes.length>1000000)throw Error('Tiến độ nén vượt 1 MB. Hãy xuất bản sao JSON.')
   let raw=''
   for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
   await verify()
   await send(path,JSON.stringify({message:'Nhớ · Tiến độ học',sha:sha||undefined,content:btoa(raw)}))
  }
 }
}
