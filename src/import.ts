import Papa from 'papaparse'
import {models,schemas, type Entry,type Kind,backup} from './schema'
import katex from 'katex'

export const mathOptions={trust:false,throwOnError:true,maxExpand:500,maxSize:12,strict:'error' as const}
export function validateEntry(entry:Entry){
 if(entry.kind==='cards'&&entry.data.type==='formula'){
   try {katex.renderToString(entry.data.latex,mathOptions)}
   catch {throw Error('Công thức LaTeX không hợp lệ')}
 }
 if(entry.kind==='points'){
   const ids=entry.data.exercises.map(e=>e.id)
   if(new Set(ids).size!==ids.length) throw Error('ID bài tập bị trùng')
 }
}
export const key=(e:Entry)=>e.kind+':'+e.data.id
export function label(e:Entry){
 switch(e.kind){
  case 'items':return e.data.word+' · '+e.data.meaning_vi
  case 'points':return e.data.title_vi
  case 'cards':return e.data.front
  case 'passages':return e.data.text
  case 'questions':return e.data.stem
 }
}
function checkPassage(e:Entry,all:Map<string,Entry>){
 if(e.kind==='questions'&&e.data.passage_id!==null){
  const p=all.get('passages:'+e.data.passage_id)
  if(p?.kind!=='passages'||p.data.part!==e.data.part) throw Error('Đoạn văn không tồn tại hoặc sai Part')
 }
}
export function checkBackup(raw:unknown){
 const parsed=backup.safeParse(raw)
 if(!parsed.success) throw Error('Bản sao không hợp lệ tại '+parsed.error.issues[0].path.join('.'))
 const b=parsed.data
 const decks=new Set(b.decks.map(d=>d.id))
 const all=new Map(b.entries.map(e=>[key(e),e]))
 if(b.slots&&new Set(b.slots.map(s=>s.id)).size!==b.slots.length)throw Error('Lịch học trùng ID')
 if(decks.size!==b.decks.length||all.size!==b.entries.length||new Set(b.events.map(e=>e.id)).size!==b.events.length)
  throw Error('Bản sao có ID trùng')
 const ends=new Map<string,string>()
 for(const g of [...(b.plan?.goals??[])].sort((a,b)=>(a.from??'').localeCompare(b.from??''))){
  const from=g.from??''
  if((g.until&&g.until<=from)||(ends.get(g.id)??'')>from)throw Error('Thời gian áp dụng mục tiêu bị trùng hoặc không hợp lệ')
  ends.set(g.id,g.until??'9999-12-31')
 }
 const papers=new Map<string,number>()
 for(const e of [...b.events].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id))){
  const c=e.test
  if(!c){
   if(e.action==='toeic'||e.action==='paper')throw Error('Thiếu dữ liệu lượt làm bài')
   continue
  }
  if(c.type==='start'){
   if(papers.has(e.itemId)||new Set(c.questions.map(q=>q.id)).size!==c.questions.length||
     (c.mode==='exam'&&c.seconds===0))throw Error('Đề trong bản sao không hợp lệ')
   papers.set(e.itemId,c.questions.length)
  }else{
   const size=papers.get(e.itemId)
   if(!size||('index' in c&&c.index>=size))throw Error('Thiếu đề gốc hoặc sai số câu trong lịch sử')
  }
 }
 for(const e of b.entries){
  if(e.kind==='cards'&&!decks.has(e.deck)) throw Error('Thiếu bộ thẻ')
  validateEntry(e)
  checkPassage(e,all)
 }
 return b
}
export function parseFile(name:string,raw:string){
 raw=raw.replace(/^\uFEFF/,'')
 if(/\.json$/i.test(name)){
  let obj
  try {obj=JSON.parse(raw)} catch {throw Error('JSON sai cú pháp')}
  if(!obj||typeof obj.schema!=='string'||!Object.hasOwn(schemas,obj.schema)) throw Error('Cần JSON học liệu nho.*.v1. Bản sao lưu được mở trong Cài đặt.')
  const model=schemas[obj.schema as keyof typeof schemas]
  const keys=Object.keys(model.shape)
  if(Object.keys(obj).some(k=>!keys.includes(k)))throw Error('Tệp có trường không thuộc schema')
  if(keys.includes('deck')&&(typeof obj.deck!=='string'||!obj.deck.trim()))throw Error('Thiếu tên bộ thẻ')
  for(const k of keys.filter(k=>k!=='deck'&&k!=='schema')){
   if(!Array.isArray(obj[k])||(!obj[k].length&&k!=='passages')) throw Error('Thiếu danh sách '+k)
  }
  return obj as Record<string,unknown>
 }
 if(!/\.(csv|tsv|txt)$/i.test(name))throw Error('Chọn CSV, TSV, TXT hoặc JSON')
 const separators=['\t',',',';','|']
 const headerLine=raw.trimStart().split(/\r?\n/,1)[0]
 const declared=separators.find(sep=>{
  const cols=headerLine.toLowerCase().split(sep).map(s=>s.trim().replace(/^"|"$/g,''))
  return cols.includes('front')&&cols.includes('back')
 })
 const result=Papa.parse<string[]>(raw,{skipEmptyLines:'greedy',delimiter:/\.tsv$/i.test(name)?'\t':declared??'',delimitersToGuess:separators})
 if(result.errors.length)throw Error('Kiểm tra dấu phân cách và dấu nháy ở dòng '+((result.errors[0].row??0)+1))
 const rows=result.data
 if(!rows.length)throw Error('Tệp rỗng')
 const header=rows[0].map(x=>x.trim().toLowerCase())
 const named=header.includes('front')&&header.includes('back')
 if(named&&new Set(header).size!==header.length)throw Error('Tiêu đề cột bị trùng. Mỗi cột chỉ dùng một tên.')
 const columns=named?header:['front','back','tags']
 if(named)rows.shift()
 if(!rows.length)throw Error('Chưa có thẻ')
 return {schema:'nho.cards.v1',deck:name.replace(/\.[^.]+$/,''),cards:rows.map(row=>{
  const obj=Object.fromEntries(columns.map((k,i)=>[k,row[i]?.trim()??'']))
  if(obj.type==='code')obj.back=row[columns.indexOf('back')]??''
  return {source:'import',license:'unknown',...obj,id:obj.id||'row:'+JSON.stringify([name,obj.front]),
    type:obj.type||'basic',tags:(obj.tags||'').split(/[ ,;]+/).filter(Boolean),
    ...(row.length>columns.length?{extra:true}:{})}
 })} as Record<string,unknown>
}
export function preview(file:Record<string,unknown>,deck:string,existing:Entry[]){
 const all=new Map(existing.map(e=>[key(e),e]))
 const seen=new Set<string>()
 const errors:string[]=[]
 const fresh:Entry[]=[],updates:Entry[]=[]
 let skipped=0
 for(const kind of Object.keys(models) as Kind[]){
  const rows=file[kind]
  if(!Array.isArray(rows))continue
  rows.forEach((raw,i)=>{
   try {
    const parsed=models[kind].safeParse(raw)
    if(!parsed.success){
     throw Error(parsed.error.issues.map(x=>x.path.join('.')+' '+(x.code==='unrecognized_keys'?'Thừa cột hoặc trường':x.message)).join(', '))
    }
    const e={kind,data:parsed.data,...(kind==='cards'?{deck}:{})} as Entry
    validateEntry(e)
    const k=key(e),old=all.get(k)
    if(seen.has(k)){skipped++;return}
    checkPassage(e,all)
    if(e.kind==='passages'&&old?.kind==='passages'&&old.data.part!==e.data.part)
      throw Error('Không thể đổi Part của đoạn văn đã lưu')
    seen.add(k)
    all.set(k,e)
    if(!old)fresh.push(e)
    else if(JSON.stringify(old)!==JSON.stringify(e))updates.push(e)
    else skipped++
   }catch(err){errors.push(kind+' #'+(i+1)+' · '+(err as Error).message)}
  })
 }
 return {fresh,updates,skipped,errors}
}
export function anki(cards:Extract<Entry,{kind:'cards'}>[]){
 return Papa.unparse(cards.map(({data:c})=>{
 const cloze=c.type==='cloze'
 const front=cloze?c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'[…]'):c.front
 const answer=[cloze?c.front.replace(/\{\{c1::([^{}]+)\}\}/g,'$1'):'',c.type==='formula'?'\\('+c.latex+'\\)':'',c.back,c.conditions,c.example].filter(Boolean).join('\n')
 return [front,answer,c.tags.map(t=>t.replace(/\s/g,'_')).join(' ')]
 }),{quotes:true,escapeFormulae:true})
}
