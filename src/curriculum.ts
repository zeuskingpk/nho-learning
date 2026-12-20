import type {Lesson} from './reading'
import type {Question} from './schema'

type Item=Pick<Question,'id'|'part'|'topic'|'stem'|'options'|'answer'|'explanation_vi'|'passage_id'> & {
 trap_vi:string,evidence:string[],reviewed:boolean,source:string
}
type Text={id:string,type:string,text:string,part:number,setType:string,wordCount:number}
type Batch={code:string,title:string,tip:string,batch:number,examples:string[][],questions:Item[],passages:Text[]}
export const batches=Object.values(import.meta.glob<Batch>('./lessons/*.json',{eager:true,import:'default'}))
export type CourseUnit=Lesson & {code?:string,examples?:string[][],paper?:Question[],seconds?:number}
export const notes=new Map<string,Item>()
export const supplements=new Map<string,CourseUnit>()
const range=(n:number)=>Array.from({length:n},(_,i)=>i+1)
const codes=['D',...range(10).map(i=>'G'+i),...range(8).map(i=>'P6-'+i),...range(16).map(i=>'P7-'+i),...range(4).map(i=>'T'+i)]
export const labels=['Đánh giá đầu vào','Nền tảng tiếng Anh','Từ vựng và cấu trúc công sở','Từ vựng theo chủ đề','Đọc điền khuyết · Part 6','Đọc hiểu · Part 7','Tổng ôn Reading','Thi thử Reading']
function grammarBand(code:string){
 if(code==='D')return 'Đánh giá'
 if(code.startsWith('G'))return Number(code.slice(1))<=3?'Cơ bản':Number(code.slice(1))<9?'Củng cố':'Vận dụng'
 return Number(code.split('-')[1])<=4?'Củng cố':'Vận dụng'
}
for(const [i,code] of codes.entries()){
 const files=batches.filter(b=>b.code===code).sort((a,b)=>a.batch-b.batch)
 const {title,tip,examples}=files[0]
 const passages=new Map(files.flatMap(b=>b.passages).map(p=>[p.id,p]))
 const paper=files.flatMap(b=>b.questions).map(item=>{
  notes.set(item.id,item)
  const {trap_vi,evidence,reviewed,source,...q}=item
  const p=passages.get(q.passage_id??'')
  return {...q,source:'Nhớ',license:'Tự biên soạn',audio_file:null,skill_tags:[q.topic],needs_review:!reviewed,
   difficulty:code.startsWith('T')?'Thi thử':grammarBand(code),
   context:p?{id:p.id,text:p.text,type:p.type,part:p.part,kind:'text' as const}:undefined}
 })
 const mock=code.startsWith('T'),diagnostic=code==='D',grammar=code.startsWith('G')
 const stage=labels[diagnostic?0:mock?7:grammar?i<=5?2:3:code.startsWith('P6')?4:5]
 supplements.set(code,{id:'r'+(100+i),code,title,stage,tip,examples,paper,words:[],order:100+i,
  questions:paper.map(q=>q.id),type:mock||diagnostic?'test':grammar?'grammar':'reading',
  seconds:diagnostic?1800:mock?4500:grammar?400:paper.length*60})
}
export function curriculum(base:Lesson[]):CourseUnit[]{
 const result:CourseUnit[]=[]
 const add=(code:string)=>result.push(supplements.get(code)!)
 add('D')
 const slots=[13,16,19,22,25,31,35,38,40]
 const imported=base.some(u=>u.id==='v1')
 for(const u of base.filter(l=>l.order<=40)){
  result.push(u)
  if(slots.includes(u.order))add('G'+(slots.indexOf(u.order)+1))
 }
 if(!imported)for(const i of range(9))add('G'+i)
 add('G10')
 const old=(n:number)=>result.push(...base.filter(u=>u.order===n))
 old(42);old(43)
 for(const i of range(8))add('P6-'+i)
 old(44);old(45)
 for(const i of range(16)){
  if(i===9)old(46)
  if(i===13)old(47)
  add('P7-'+i)
 }
 old(48)
 for(const i of range(4))add('T'+i)
 return result
}
export function recommended(q:Question){
 const direct=/^path-([vrb]\d+)-/.exec(q.id)
 if(direct)return direct[1]
 return [...supplements.values()].find(u=>u.type!=='test'&&u.paper?.some(x=>x.topic===q.topic&&x.part===q.part))?.id
}
// Only sentence positions, not source text, for the six legacy passages.
const spans:Record<string,number[][]>={
 r1:[[1],[2,3],[4],[5]],r2:[[1],[1,2],[3],[3]],r3:[[2],[3,5],[6]],
 r4:[[2,3],[2],[5]],r5:[[1,3,4,5],[2,4],[4]],r6:[[10],[2,3,5,9,11],[9]]
}
export function clues(q:Question):string[]{
 const t=q.context?.text
 if(!t)return []
 const meta=notes.get(q.id)
 if(meta&&meta.stem===q.stem)return meta.evidence.filter(ev=>t.includes(ev))
 const m=/^path-(r[1-6])-(\d+)$/.exec(q.id)
 if(!m)return []
 const sentences=t.split(/\n+|(?<=[.?])\s+(?=[A-Z]|\[)/)
 return spans[m[1]][Number(m[2])-1]?.map(n=>sentences[n]).filter(Boolean)??[]
}
