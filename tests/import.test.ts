import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {schemas} from '../src/schema'
import {preview,parseFile,checkBackup,anki} from '../src/import'
import {due} from '../src/db'
import {vi} from 'vitest'

const sample=(name:string)=>parseFile(name+'.json',readFileSync('samples/'+name+'.json','utf8'))
for(const n of ['cards','vocab','grammar','toeic']){
 it('Đọc và bỏ trùng '+n,()=>{
  const f=sample(n)
  expect(schemas[f.schema as keyof typeof schemas].safeParse(f).success).toBe(true)
  const a=preview(f,'d',[])
  expect(a.errors).toEqual([])
  expect(a.fresh).toHaveLength(5)
  expect(preview(f,'d',a.fresh).skipped).toBe(5)
 })
}
it('Tách mục lỗi, ID trùng và cập nhật',()=>{
 const f=sample('cards')
 const rows=f.cards as any[]
 const old=preview(f,'d',[]).fresh
 rows[0].back='mới'
 rows[1].front='thiếu cloze'
 rows[2].latex='\\badcommand'
 rows.push(rows[0])
 const p=preview(f,'d',old)
 expect([p.errors.length,p.skipped,p.updates.length]).toEqual([2,3,1])
})
it('Chặn liên kết đoạn văn sai',()=>{
 const file=sample('toeic')
 ;(file.questions as any[])[0].passage_id='missing'
 expect(preview(file,'d',[]).errors).toHaveLength(1)
})
for(const [ext,text] of [['csv','front,back\n"a,b","x"'],['tsv','a\tb'],['txt','a\tb']]){
 it('Đọc '+ext,()=>{
  const f=parseFile('x.'+ext,text)
  const result=preview(f,'d',[])
  expect(result.fresh).toHaveLength(1)
  expect(preview(f,'d',result.fresh).skipped).toBe(1)
 })
}
it('Xuất CSV an toàn',()=>{
 const rows=preview(parseFile('a.csv','=1+2,3'),'d',[]).fresh
 expect(anki(rows.filter(e=>e.kind==='cards'))).toContain("'=1+2")
})
it('Từ chối bản sao hỏng và file lạ',()=>{
 expect(()=>checkBackup({})).toThrow()
 expect(()=>parseFile('x.json','{"schema":"constructor"}')).toThrow()
})
it('Nhắc sao lưu theo ngày Việt Nam',()=>{
 vi.useFakeTimers()
 try{
 const store={decks:[{name:'a',id:'a',deadline:'',subject:'A'}],entries:[],last:undefined,since:'2026-01-01T10:00:00Z'}
 vi.setSystemTime(new Date('2026-01-07T16:59:59Z'))
 expect(due(store)).toBe(false)
 vi.setSystemTime(new Date('2026-01-07T17:00:00Z'))
 expect(due(store)).toBe(true)
 }finally{vi.useRealTimers()}
})
