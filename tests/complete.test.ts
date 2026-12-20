import {expect,it} from 'vitest'
import {batches,clues,curriculum,notes,supplements} from '../src/curriculum'
import {testAction,type Backup,type TestAction} from '../src/schema'
import {replay,score,estimate} from '../src/testsEngine'
import {breakdown} from '../src/ReadingResults'
import {checkBackup} from '../src/import'
import {readFileSync} from 'node:fs'

it('loads 39 original modules in batches without changing the starter order',()=>{
 const starter=JSON.parse(readFileSync('src/foundation.json','utf8'))
 const ordered=curriculum(starter.units)
 expect(ordered).toHaveLength(49)
 expect(ordered[1].id).toBe('b1')
 expect(new Set(ordered.map(u=>u.id)).size).toBe(49)
 expect(notes.size).toBe(800)
 expect(batches).toHaveLength(56)
 const all=batches.flatMap(b=>b.questions)
 expect(all).toHaveLength(800)
 expect(batches.every(b=>b.questions.length<=20&&b.questions.length)).toBe(true)
 expect(all.every(q=>!q.reviewed&&q.source==='ai'&&q.explanation_vi&&q.trap_vi)).toBe(true)
 expect(new Set(all.filter(q=>q.part===5).map(q=>q.stem)).size).toBe(336)
})
it('keeps complete passage groups, individual evidence, distinct choices and valid snapshots',()=>{
 const texts=new Map(batches.flatMap(b=>b.passages.map(p=>[p.id,p])))
 expect(texts.size).toBe(124)
 for(const [code,u] of supplements){
  const paper=u.paper!
  expect(testAction.safeParse({type:'start',title:u.title,testId:'course:'+u.id,questions:paper,seconds:u.seconds,mode:'exam'}).success).toBe(true)
  const counts=[5,6,7].map(n=>paper.filter(q=>q.part===n).length)
  if(code==='D')expect(counts).toEqual([16,8,16])
  if(code.startsWith('T')){
   expect(counts).toEqual([30,16,54]);expect(u.seconds).toBe(4500)
   expect([29,10,15]).toEqual(['single','double','triple'].map(s=>paper.filter(q=>q.part===7&&texts.get(q.passage_id!)?.setType===s).length))
  }
  if(code.startsWith('G')){
   expect(counts).toEqual([20,0,0]);expect(u.seconds).toBe(400)
   expect(u.examples).toHaveLength(3)
   expect(u.tip.split(/\s+/).length).toBeLessThanOrEqual(200)
  }
  if(code.startsWith('P6'))expect(counts).toEqual([0,12,0])
  for(const q of paper){
   expect(new Set(Object.values(q.options).map(s=>s.trim().toLowerCase())).size).toBe(4)
   expect(q.options[q.answer]).toBeTruthy()
   if(q.part===5)continue
   const p=texts.get(q.passage_id!)!
   expect(p.part).toBe(q.part)
   expect(p.wordCount).toBe(p.text.trim().split(/\s+/).length)
   expect(clues(q)).toEqual(notes.get(q.id)!.evidence)
   expect(clues(q).length).toBeGreaterThan(0)
   if(q.part===6){
    expect(p.wordCount>=80&&p.wordCount<=150).toBe(true)
    const group=paper.filter(r=>r.passage_id===p.id)
    expect(group.length).toBe(4)
    expect(group.filter(t=>t.topic==='Chèn câu')).toHaveLength(1)
    expect(p.text.match(/\[\d\]/g)).toEqual(['[1]','[2]','[3]','[4]'])
   }else if(p.setType==='single')expect(p.wordCount>=100&&p.wordCount<=250).toBe(true)
  }
 }
})
type Event=Backup['events'][number]
function event(run:string,time:number,test:TestAction):Event{
 return {id:run+'-'+time,at:new Date(Date.UTC(2027,0,1)+time*1000).toISOString(),itemId:run,action:'paper',test}
}
it('scores all four 75 minute tests, restores each from backup and estimates Reading only',()=>{
 for(const u of [...supplements.values()].filter(l=>l.code?.startsWith('T'))){
  const events=[event('a',0,{type:'start',testId:'course:'+u.id,title:u.title,questions:u.paper!,mode:'exam',seconds:4500})]
  u.paper!.forEach((q,i)=>{
   events.push(event('a',i*2+1,{type:'move',index:i}),event('a',i*2+2,{type:'pick',index:i,choice:q.answer}))
  })
  const backup=checkBackup({schema:'nho.backup.v1',at:events[0].at,theme:'auto',entries:[],decks:[],events})
  expect(replay(backup.events).attempts[0].finished).toBe(0)
  const {attempts,mistakes}=replay([...backup.events,event('a',4505,{type:'finish'})])
  expect(score(attempts[0]).correct).toBe(100)
  expect(estimate(attempts[0]).reading).toBe(495)
  expect(attempts[0].finished-attempts[0].started).toBe(4500000)
  expect(mistakes).toHaveLength(0)
  expect(breakdown(attempts).map(b=>b.correct)).toEqual([30,16,54])
 }
})
it('keeps the 1,3,7,14 day calendar separate from immediate repair and restarts it after another mistake',()=>{
 const events:Event[]=[]
 const q=supplements.get('G1')!.paper![0]
 function answer(day:number,right=true){
  const run='try'+events.length
  const time=day*86400+events.length
  events.push(event(run,time,{type:'start',mode:day===0&&!right?'practice':'repair',seconds:0,questions:[q],title:'Ôn',testId:'repair'}),
   event(run,time+1,{type:'pick',index:0,choice:right?q.answer:q.answer==='B'?'A':'B'}),event(run,time+2,{type:'finish'}))
  return replay(events)
 }
 expect(answer(0,false).scheduled[0].due).toBe('2027-01-02')
 expect(answer(0).mistakes.length).toBe(0)
 expect(answer(1).scheduled[0].due).toBe('2027-01-04')
 expect(answer(3).scheduled[0].due).toBe('2027-01-08')
 expect(answer(7).scheduled[0].due).toBe('2027-01-15')
 expect(answer(14).scheduled.length).toBe(0)
 expect(answer(16,false).scheduled[0].due).toBe('2027-01-18')
 expect(answer(17,false).scheduled[0].step).toBe(0)
})
