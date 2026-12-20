import {liveQuery} from 'dexie'
import {useEffect,useSyncExternalStore} from 'react'
import {db} from './db'
import {bookmark} from './bookmark'
import {Changed,cloud,credentials,saveAccess} from './progressCloud'
import {mergeProgress,progressFile,type ProgressFile} from './progressMerge'

const prefix='nho:anna:v1:'
const listeners=new Set<()=>void>()
let status={enabled:false,busy:false,message:'',last:0}
function update(change:Partial<typeof status>){
 status={...status,...change}
 listeners.forEach(f=>f())
}
function subscribe(f:()=>void){listeners.add(f);return ()=>{listeners.delete(f)}}
export function useStatus(){return useSyncExternalStore(subscribe,()=>status)}
function local(events:ProgressFile['events']){
 const quizzes=Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>[k.slice(prefix.length),JSON.parse(localStorage.getItem(k)!)]))
 return progressFile.parse({version:1,events,mark:bookmark(),quizzes})
}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
let generation=0
let inflight:Promise<number>|undefined
let timer:number|undefined
let dirty=false
function schedule(){
 if(status.enabled&&!status.busy)update({last:0})
 dirty=true
 clearTimeout(timer)
 timer=window.setTimeout(()=>void syncNow(),2200)
}
async function pullPush(epoch:number){
 const token=await credentials()
 if(epoch!==generation)return 0
 if(!token){if(status.enabled)update({enabled:false,last:0,message:''});return 0}
 update({enabled:true,busy:true,message:''})
 if(!navigator.onLine)throw Error('Đang ngoại tuyến. Sẽ đồng bộ khi có mạng.')
 const api=cloud(token)
 for(let trial=0;trial<3;trial++){
  const {data,sha}=await api.read()
  if(epoch!==generation)return 0
  const snapshot=local(await db.events.toArray())
  const merged=mergeProgress(snapshot,data??{version:1,events:[],quizzes:{}})
  const ids=new Set(snapshot.events.map(e=>e.id))
  const additions=merged.events.filter(e=>!ids.has(e.id))
  if(additions.length)await db.transaction('rw',db.events,async()=>{
   const existing=await db.events.bulkGet(additions.map(e=>e.id))
   const fresh=additions.filter((e,i)=>{
    if(existing[i]&&!same(existing[i],e))throw Error('Xung đột lịch sử. Đã dừng đồng bộ.')
    return !existing[i]
   })
   if(fresh.length)await db.events.bulkAdd(fresh)
  })
  if(epoch!==generation)return 0
  const current=local([])
  const latest=mergeProgress(current,{...merged,events:[]})
  if(latest.mark&&!same(latest.mark,current.mark)){
   localStorage.setItem('nho:course:resume',JSON.stringify(latest.mark))
   window.dispatchEvent(new Event('nho-remote-position'))
  }
  for(const [key,q] of Object.entries(latest.quizzes)){
   if(!same(current.quizzes[key],q)){
    localStorage.setItem(prefix+key,JSON.stringify(q))
    window.dispatchEvent(new CustomEvent('nho-answer',{detail:key}))
   }
  }
  const output={...latest,events:merged.events}
  if(!same(output,data)){
   try{await api.write(output,sha)}
   catch(e){if(e instanceof Changed)continue;throw e}
  }
  if(epoch===generation)update({last:Date.now(),message:''})
  return merged.events.length
 }
 throw Error('Thiết bị khác đang ghi tiến độ. Sẽ thử lại.')
}
export function syncNow():Promise<number>{
 if(inflight)return inflight
 const epoch=generation
 dirty=false
 clearTimeout(timer)
 inflight=pullPush(epoch).catch(e=>{
  if(epoch===generation)update({message:e instanceof TypeError||e?.name==='TimeoutError'?'Chưa kết nối được. Sẽ thử lại.':e instanceof Error?e.message:'Chưa đồng bộ được.'})
  return 0
 }).finally(()=>{
  inflight=undefined
  update({busy:false})
  if(dirty&&epoch===generation)schedule()
 })
 return inflight
}
export async function connect(token:string){
 if(!/^github_pat_[a-zA-Z0-9_]+$/.test(token))throw Error('Hãy dùng fine-grained token riêng cho Nhớ.')
 await cloud(token).verify()
 await saveAccess(token)
 generation++
 update({enabled:true,last:0})
 if(inflight)await inflight
 await syncNow()
}
export async function disconnect(){
 generation++
 clearTimeout(timer)
 await saveAccess('')
 update({enabled:false,message:'',last:0})
}
export function useAutoSync(){
 useEffect(()=>{
  let previous:number|undefined
  const sub=liveQuery(()=>db.events.count()).subscribe(count=>{
   if(previous!==undefined&&count!==previous)schedule()
   previous=count
  })
  const refresh=()=>{if(!document.hidden||dirty)void syncNow()}
  const flush=()=>{if(dirty)void syncNow()}
  const poll=window.setInterval(()=>{if(!document.hidden)void syncNow()},60000)
  window.addEventListener('online',refresh)
  window.addEventListener('focus',refresh)
  window.addEventListener('pagehide',flush)
  window.addEventListener('nho-change',schedule)
  document.addEventListener('visibilitychange',refresh)
  void syncNow()
  return ()=>{
   sub.unsubscribe()
   clearInterval(poll)
   window.removeEventListener('online',refresh)
   window.removeEventListener('focus',refresh)
   window.removeEventListener('pagehide',flush)
   window.removeEventListener('nho-change',schedule)
   document.removeEventListener('visibilitychange',refresh)
  }
 },[])
}
