import {native,study} from './native'
import Dexie,{liveQuery,type Table} from 'dexie'
import {useEffect,useState} from 'react'
import {type Backup,type Deck,type Entry} from './schema'
import {checkBackup} from './import'
import {planModel,timerModel,slotModel,type Slot,type Plan,type Timer} from './schema'
import {defaults,elapsed,segments,vietnamDate} from './daily'
export {vietnamDate} from './daily'

class Library extends Dexie{
 decks!:Table<Deck,string>
 entries!:Table<Entry,[string,string]>
 events!:Table<Backup['events'][number],string>
 meta!:Table<{id:string,value:string},string>
 constructor(){
  super('nho')
  this.version(1).stores({decks:'id',entries:'[kind+data.id],deck',events:'id,at,itemId',meta:'id'})
  this.events.hook('updating',()=>{throw Error('Lịch sử chỉ được thêm')})
  this.events.hook('deleting',()=>{throw Error('Lịch sử chỉ được thêm')})
 }
}
export const db=new Library()
async function readFavorites(){
 return (await db.meta.where('id').startsWith('favorite:').toArray()).map(row=>row.id.slice(9))
}
export function toggleFavorite(key:string){
 return db.transaction('rw',db.meta,async()=>{
  const id='favorite:'+key
  if(await db.meta.get(id))await db.meta.delete(id)
  else await db.meta.put({id,value:'1'})
 })
}
async function preferences(){
 const p=await db.meta.get('plan'),t=await db.meta.get('timer')
 return {plan:p?planModel.parse(JSON.parse(p.value)):defaults,timer:t?timerModel.parse(JSON.parse(t.value)):undefined}
}
async function slots(){
 return (await db.meta.where('id').startsWith('slot:').toArray()).map(m=>slotModel.parse(JSON.parse(m.value)))
}
export function saveSlot(slot:Slot,remove=false){
 return db.transaction('rw',db.meta,async()=>{
  await mark()
  const id='slot:'+slot.id
  if(remove)await db.meta.delete(id)
  else await db.meta.put({id,value:JSON.stringify(slotModel.parse(slot))})
 })
}
async function mark(){
 if(!await db.meta.get('since'))await db.meta.put({id:'since',value:new Date().toISOString()})
}
export function savePlan(plan:Plan){
 return db.transaction('rw',db.meta,async()=>{
  await mark()
  await db.meta.put({id:'plan',value:JSON.stringify(planModel.parse(plan))})
 })
}
export function manual(itemId:string,amount:number){
 return db.transaction('rw',db.meta,db.events,async()=>{
  await mark()
  await db.events.add({id:crypto.randomUUID(),itemId,at:new Date().toISOString(),action:'manual',amount})
 })
}
export function timerAction(action:'start'|'pause'|'resume'|'stop'|'finish',expected?:Timer){
 return db.transaction('rw',db.meta,db.events,async()=>{
  const {timer:t}=await preferences()
  const now=Date.now()
  if(action==='start'){
   if(t||!expected)return false
   await mark()
   await db.meta.put({id:'timer',value:JSON.stringify(timerModel.parse({...expected,started:now}))})
   return true
  }
  if(!t||t.id!==expected?.id||t.started!==expected.started||t.elapsed!==expected.elapsed)return false
  const ms=elapsed(t,now)
  const finished=t.duration>0&&ms>=t.duration
  if(action==='finish'&&!finished)return false
  await db.events.bulkAdd(segments(t,now))
  if(action==='stop'||finished)await db.meta.delete('timer')
  else await db.meta.put({id:'timer',value:JSON.stringify({...t,elapsed:ms,started:action==='resume'?now:null})})
  return true
 })
}
export async function appendEvent(itemId:string,action:string,study?:Backup['events'][number]['study']){
 return db.events.add({id:crypto.randomUUID(),at:new Date().toISOString(),itemId,action,study})
}
async function readLimits(){
 return (await db.meta.where('id').startsWith('limit:').toArray()).map(m=>({subject:m.id.slice(6),value:Number(m.value)}))
}
async function read(){
 return db.transaction('r',db.tables,async()=>({
   ...await preferences(),slots:await slots(),favorites:await readFavorites(),entries:await db.entries.toArray(), decks:await db.decks.toArray(),events:await db.events.toArray(),limits:await readLimits(),
   since:(await db.meta.get('since'))?.value,last:(await db.meta.get('last'))?.value
 }))
}
export type Store=Awaited<ReturnType<typeof read>>
export function useLibrary(){
 const [ready,setReady]=useState(false)
 const [state,set]=useState<Store>({slots:[],plan:defaults,favorites:[],timer:undefined,decks:[],entries:[],events:[],limits:[],since:undefined,last:undefined})
 const [failed,fail]=useState(false)
 useEffect(()=>{
  const sub=liveQuery(read).subscribe({next:value=>{set(value);setReady(true)},error:()=>fail(true)})
  return ()=>sub.unsubscribe()
 },[])
 return {state,failed,ready}
}
export async function save(entries:Entry[],deck?:Deck){
 await db.transaction('rw',db.tables,async()=>{
  if(!await db.meta.get('since'))await db.meta.put({id:'since',value:new Date().toISOString()})
  if(deck)await db.decks.put(deck)
  for(const e of entries)if(e.kind==='cards'&&!await db.decks.get(e.deck))throw Error('Bộ thẻ không còn tồn tại')
  await db.entries.bulkPut(entries)
 })
}
export function download(name:string,content:string){
 if(native)return study.save({name,content,mime:name.endsWith('.csv')?'text/csv':'application/json'})
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob([content],{type:name.endsWith('csv')?'text/csv;charset=utf-8':'application/json'}))
 a.href=url;a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export async function snapshotAll(theme:string){
 const at=new Date().toISOString()
 const snapshot=await db.transaction('rw',db.tables,async()=>{
  const {plan,timer}=await preferences()
  const now=Date.now()
  if(timer&&timer.started!==null){
   await db.events.bulkAdd(segments(timer,now))
   const ms=elapsed(timer,now)
   if(timer.duration&&ms>=timer.duration)await db.meta.delete('timer')
   else await db.meta.put({id:'timer',value:JSON.stringify({...timer,elapsed:ms,started:now})})
  }
  return checkBackup({
   plan,slots:await slots(),favorites:await readFavorites(),schema:'nho.backup.v1',theme,at,since:(await db.meta.get('since'))?.value,entries:await db.entries.toArray(),
   decks:await db.decks.toArray(),events:await db.events.toArray(),limits:await readLimits()
  })
 })
 return snapshot
}
export async function exportAll(theme:string){
 const snapshot=await snapshotAll(theme),at=snapshot.at
 await download('nho-'+at.replace(/[:.]/g,'-')+'.json',JSON.stringify(snapshot,null,2))
 await db.meta.put({id:'last',value:at})
}
export async function restore(b:Backup){
 await db.transaction('rw',db.tables,async()=>{
  const {timer}=await preferences()
  if(timer)await db.events.bulkAdd(segments(timer,Date.now()))
  await db.decks.clear()
  await db.entries.clear()
  await db.decks.bulkAdd(b.decks)
  await db.entries.bulkAdd(b.entries)
  for(const e of b.events){
    const old=await db.events.get(e.id)
    if(!old)await db.events.add(e)
    else if(JSON.stringify(old.test)!==JSON.stringify(e.test)||old.amount!==e.amount||old.subject!==e.subject||old.at!==e.at||old.action!==e.action||old.itemId!==e.itemId||JSON.stringify(old.study)!==JSON.stringify(e.study))throw Error('Lịch sử xung đột. Đã hủy khôi phục.')
  }
  await db.meta.clear()
 for(const s of b.slots??[])await db.meta.put({id:'slot:'+s.id,value:JSON.stringify(s)})
  for(const key of b.favorites??[])await db.meta.put({id:'favorite:'+key,value:'1'})
  if(b.plan)await db.meta.put({id:'plan',value:JSON.stringify(b.plan)})
  for(const l of b.limits??[])await db.meta.put({id:'limit:'+l.subject,value:String(l.value)})
  await db.meta.bulkPut([{id:'since',value:b.since??b.at},{id:'last',value:b.at}])
 })
}
export function due(state:Pick<Store,'decks'|'entries'|'since'|'last'>&Partial<Pick<Store,'events'|'plan'|'slots'>>){
 const date=state.last||state.since
 return !!date&&!!(state.entries.length||state.decks.length||state.events?.length||state.slots?.length||state.plan&&state.plan!==defaults)&&
 Date.parse(vietnamDate(new Date()))-Date.parse(vietnamDate(new Date(date)))>=7*86400000
}
