import {z} from 'zod'
import {grammar,passage,question,vocab,type Entry} from './schema'

export const readingKey='reading:v1'
const text=z.string().trim().min(1)
const ids=z.array(text)
const part=z.union([z.literal(5),z.literal(6),z.literal(7)])
const lesson=z.strictObject({
 id:text,title:text,tip:text,stage:text,order:z.int().positive(),type:z.enum(['vocab','grammar','reading','test']),
 words:ids,questions:ids.min(1),en:text.optional(),vi:text.optional()
})
const word=z.tuple([text,text,text,text,text,text])
const row=z.tuple([z.int().positive(),text,text,z.record(z.string().regex(/^[A-Da-t]$/),text),z.string()])
const model=z.strictObject({
 schema:z.literal('nho.reading.v1'),units:z.array(lesson).length(44),
 entries:z.array(z.discriminatedUnion('kind',[
  z.strictObject({kind:z.literal('items'),data:vocab}),
  z.strictObject({kind:z.literal('points'),data:grammar}),
  z.strictObject({kind:z.literal('questions'),data:question.omit({audio_file:true}).extend({
   part,reviewed:z.boolean(),trap_vi:text.nullable()
  })}),
  z.strictObject({kind:z.literal('passages'),data:passage.extend({
   part,kind:z.literal('text'),format:z.enum(['email','notice','ad','chat','article','table']),
   wordCount:z.int().positive(),setType:z.enum(['single','double','triple'])
  })})
 ])),
 practice:z.array(z.strictObject({id:text,words:z.array(word).min(1),qs:z.array(row).min(1)})).length(27)
})
export type Reading=z.infer<typeof model>
export type Lesson=z.infer<typeof lesson>
export const lessonIds=['b','v','r'].flatMap((p,j)=>Array.from({length:[10,27,6][j]},(_,i)=>p+(i+1))).concat('r48')
export async function validateArchive(value:string){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
 if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!=='a078db0e6228678d7d319b810530dc5ed47b18294acf4c4eabaccde56a2e4bf2')throw Error('Thư viện bổ sung không hợp lệ.')
 return value
}
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg)}
function choices(o:Record<string,string>){
 check(new Set(Object.values(o).map(x=>x.trim().toLowerCase())).size===4,'Bốn lựa chọn phải khác nhau.')
}
export function parseReading(value:unknown){
 const result=model.safeParse(value)
 if(!result.success)throw Error('Tệp Reading sai cấu trúc tại '+(result.error.issues[0].path.join('.')||'đầu tệp')+'. Hãy chọn đúng tệp nho.reading.v1.')
 const b=result.data
 check(!/\.mp3|\.pdf|audio_file|\bPDF\b|trang\s+\d+\s*(?:PDF|→)|\bpart\s*[1-4]\b/i.test(JSON.stringify(b)),'Tệp còn tham chiếu đề nghe hoặc PDF.')
 const keys=new Set<string>(),used=new Set<string>()
 const questions=new Map(b.entries.flatMap(e=>e.kind==='questions'?[[e.data.id,e.data] as const]:[]))
 const passages=new Map(b.entries.flatMap(e=>e.kind==='passages'?[[e.data.id,e.data] as const]:[]))
 for(const {kind,data:d} of b.entries){
  const k=kind+':'+d.id
  check(!keys.has(k),'Trùng mã '+k)
  keys.add(k)
  if(kind==='questions'){
   choices(d.options)
   check(d.part===5?d.passage_id===null:d.passage_id&&passages.get(d.passage_id)?.part===d.part,'Sai liên kết đoạn đọc '+k)
   if(d.passage_id)used.add('passages:'+d.passage_id)
   check(!d.reviewed||d.trap_vi,'Thiếu bẫy ở câu đã duyệt '+k)
  }
  if(kind==='items')check(d.ipa.startsWith('/')&&d.tags.toeic_parts.every(n=>n>=5)&&d.example_en!==d.word&&d.example_vi!==d.meaning_vi,'Kiểm tra ví dụ hoặc Part của '+k)
  if(kind==='points'){
   check(d.toeic_parts.every(n=>n>=5),'Sai phần ngữ pháp')
   d.exercises.forEach(q=>choices(q.options))
  }
  if(kind==='passages')check(d.part>=6&&d.wordCount===d.text.trim().split(/\s+/).length,'Sai số từ hoặc Part ở '+k)
 }
 for(const [i,u] of b.units.entries()){
  check(lessonIds[i]===u.id&&new Set(u.questions).size===u.questions.length&&new Set(u.words).size===u.words.length,'Sai thứ tự hoặc trùng mã trong bài '+u.order)
  for(const k of [...u.words.map(w=>'items:'+w),...u.questions.map(q=>'questions:'+q)]){
   check(keys.has(k)&&(!used.has(k)||u.id==='r48'),'Liên kết không hợp lệ '+k)
   used.add(k)
  }
 }
 check([...keys].every(k=>k.startsWith('points:')||used.has(k)),'Có mục nằm ngoài lộ trình.')
 for(const [i,p] of b.practice.entries()){
  check(p.id==='v'+(i+1)&&new Set(p.qs.map(q=>q[0])).size===p.qs.length,'Sai mã bài hoặc trùng số câu '+p.id)
  for(const [w,m,,ipa,en,vi] of p.words)check(ipa.startsWith('/')&&en!==w&&vi!==m,'Thiếu câu ví dụ '+p.id+' '+w)
  for(const [n,x,y,o,z] of p.qs){
   const msg='Kiểm tra '+p.id+' câu '+n
   if(o.A){
    const q=questions.get('path-'+p.id+'-'+n)
    check(q&&q.stem===x&&q.answer===y&&Object.keys(o).length===4&&Object.entries(q.options).every(([a,t])=>o[a]===t)&&z.trim(),msg)
   }else if(Object.keys(o).length)check(/^[a-t]$/.test(y)&&o[y],msg)
   else check(x.includes('_')&&z.trim()&&y.split('/').every(a=>a.trim()),msg)
  }
 }
 return b
}
// Quizzes use positional answers. Protect their original order and grading across imports.
export async function checkedReading(value:unknown){
 const b=parseReading(value)
 const layout=[b.units.map(u=>[u.id,u.order,u.words,u.questions]),b.entries.map(e=>[e.kind,e.data.id,e.kind==='questions'?[e.data.part,e.data.answer,e.data.passage_id]:null]),b.practice.map(p=>p.qs.map(([n,,answer,o])=>[n,answer,Object.keys(o)]))]
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(layout)))
 const id=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
 check(id==='d62de4c11c7b0f486174aa9ebaa24b02615e57f1d8d7853edd01342b428a8ab4','Tệp không khớp mã bài, thứ tự hoặc khóa chấm của lộ trình v1.')
 return b
}
export function entriesOf(b:Pick<Reading,'entries'>):Entry[]{
 return b.entries.map(e=>{
  if(e.kind==='questions'){
   const {reviewed,trap_vi,...q}=e.data
   return {kind:e.kind,data:{...q,audio_file:null}}
  }
  if(e.kind==='passages'){
   const {format,setType,wordCount,...p}=e.data
   return {kind:e.kind,data:p}
  }
  return e
 })
}
