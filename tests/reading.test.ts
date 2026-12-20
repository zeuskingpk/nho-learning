import {it,expect} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {parseReading,checkedReading,entriesOf,lessonIds,type Reading} from '../src/reading'
import {record} from '../src/schema'
import {progressFile} from '../src/progressMerge'
import {stageCounts} from '../src/courseProgress'
import {matchesAnswer} from '../src/quizAnswer'
import {readBackup} from '../src/db'

const foundation=JSON.parse(readFileSync('src/foundation.json','utf8'))
it('ships only ten original lessons with complete playable questions',()=>{
 expect(existsSync('public/course')).toBe(false)
 expect(foundation.units.map((u:{id:string})=>u.id)).toEqual(lessonIds.slice(0,10))
 const entries=record.array().parse(entriesOf(foundation))
 expect(entries.filter(e=>e.kind==='items')).toHaveLength(81)
 expect(entries.filter(e=>e.kind==='questions')).toHaveLength(30)
 expect(entries.every(e=>e.data.source==='Nhớ')).toBe(true)
 expect(stageCounts([1,1,1,1,1,0,0,0,0])).toEqual([5,0,0,0])
})
it('does not reuse the mixed final or remove old resume keys',()=>{
 expect(lessonIds).toHaveLength(44)
 expect(lessonIds.at(-1)).toBe('r48')
 for(const lesson of ['final','l11','v6','r48']){
  expect(progressFile.parse({version:1,events:[],mark:{lesson},quizzes:{}}).mark?.lesson).toBe(lesson)
 }
 expect(matchesAnswer('v26-3',46,'canceled / cancelled','cancelled',true)).toBe(false)
 expect(matchesAnswer('v26-3',46,'canceled / cancelled','cancelled')).toBe(true)
})
it('reads legacy backups and rejects damaged full backups',async()=>{
 const data={schema:'nho.backup.v1',at:new Date().toISOString(),theme:'auto',decks:[],entries:[],events:[]}
 expect((await readBackup(data)).data).toMatchObject(data)
 await expect(readBackup({schema:'nho.backup.v2',data,course:{},progress:{version:1,events:[],quizzes:{}}})).rejects.toThrow()
})
function sample():Reading{
 const entries:Reading['entries']=[]
 const units=lessonIds.map((id,i)=>{
  const q=structuredClone(foundation.entries.find((e:{kind:string})=>e.kind==='questions'))
  q.data.id=id
  entries.push(q)
  return {...foundation.units[0],order:i+1,id,questions:[id],words:[]}
 })
 const practice:Reading['practice']=Array.from({length:27},(_,i)=>({id:'v'+(i+1),words:[['a','b','c','/a/','Example.','Ví dụ.']],qs:[[1,'I ___.','work',{},'I work.']]}))
 return {schema:'nho.reading.v1',entries,units,practice}
}
it('rejects wrong references, incomplete examples, audio, duplicate IDs and changed grading layout',async()=>{
 const data=sample()
 expect(parseReading(data).units.length).toBe(44)
 await expect(checkedReading(data)).rejects.toThrow('khóa chấm')
 for(const change of [
  (b:Reading)=>b.units[0].questions.push('missing'),
  (b:Reading)=>b.entries.push(b.entries[0]),
  (b:Reading)=>b.practice[0].words[0][4]='',
  (b:Reading)=>b.units[1].tip='file.mp3',
  (b:Reading)=>b.units[1].tip='file.pdf',
  (b:Reading)=>{const q=b.entries[0];if(q.kind==='questions')q.data.options.B=q.data.options.A}
 ]){
  const b=sample();change(b)
  expect(()=>parseReading(b)).toThrow()
 }
})
