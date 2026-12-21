import {it,expect} from 'vitest'
import {todayCards,homeMood} from '../src/domState'
import {dailyLog,defaults} from '../src/daily'
import type {Store} from '../src/db'
import {entriesOf} from '../src/reading'
import foundation from '../src/foundation.json'

const today='2026-12-21'
const entries=entriesOf(foundation as Parameters<typeof entriesOf>[0])
const words=entries.filter(e=>e.kind==='items')
function seen(row:number,at:string):Store['events'][number]{
 return {id:String(row)+at,itemId:'items:'+words[row].data.id,at,action:'learn',study:{quality:4,stage:0,subject:'Anh',repair:false}}
}
it('exports only distinct vocabulary seen on the Vietnam date with matching meanings',()=>{
 const events=[seen(1,'2026-12-21T01:00:00Z'),seen(0,'2026-12-20T17:00:00Z'),seen(0,'2026-12-21T06:00:00Z'),seen(2,'2026-12-21T17:00:00Z')]
 const cards=todayCards({entries,events},today)
 expect(cards).toEqual(words.slice(0,2).map(({data:w})=>({id:w.id,word:w.word,meaning:w.meaning_vi})))
 expect(todayCards({entries,events:[]},today)).toEqual([])
 expect(todayCards({entries:[],events},today)).toEqual([])
})
it('reacts to focus, reminders, and streaks without adding learning events',()=>{
 const events=[seen(0,'2026-12-21T01:00:00Z')]
 const daily={today,chain:7,log:dailyLog(events,new Set())}
 const store={entries,events,plan:defaults,organizer:[],slots:[]} as unknown as Store
 expect(homeMood(store,daily).state).toBe(9)
 store.slots=[{id:'a',time:'08:00',day:today,subject:'Anh',minutes:30}]
 expect(homeMood(store,daily,new Date(events[0].at)).state).toBe(8)
 expect(homeMood({...store,timer:{started:1} as Store['timer']},daily).state).toBe(4)
 expect(events).toHaveLength(1)
})
it('keeps Đốm resting until study today even with habits, reminders and yesterday’s cards',()=>{
 const events:Store['events']=[seen(0,'2026-12-20T03:00:00Z'),{id:'water',itemId:'water',at:'2026-12-21T01:00:00Z',action:'manual',amount:1}]
 const store={entries,events,plan:defaults,organizer:[{kind:'task',day:today,done:true}],slots:[{time:'08:00',day:today}]} as unknown as Store
 const mood=()=>homeMood(store,{today,chain:1,log:dailyLog(events,new Set())},new Date('2026-12-21T01:00:00Z'))
 expect(mood().state).toBe(0)
 store.slots=[]
 expect(mood().state).toBe(0)
 events.push(seen(1,'2026-12-21T01:02:00Z'))
 expect(mood().state).toBe(6)
})
