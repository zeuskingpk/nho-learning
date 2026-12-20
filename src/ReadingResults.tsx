import {Link} from 'react-router-dom'
import {useLayoutEffect,useRef} from 'react'
import {type Attempt,estimate,score} from './testsEngine'
import {clues,recommended,supplements} from './curriculum'
import type {Question} from './schema'

export function Evidence({q,show}:{q:Question,show:boolean}){
 const root=useRef<HTMLElement>(null)
 const t=q.context!.text
 const pieces=show?clues(q):[]
 const matches=pieces.flatMap(s=>{const i=t.indexOf(s);return i<0?[]:[{i,end:i+s.length}]}).sort((a,b)=>a.i-b.i)
 useLayoutEffect(()=>{
  const el=root.current,mark=el?.querySelector('mark')
  if(el&&mark)el.scrollTop=mark.getBoundingClientRect().top-el.getBoundingClientRect().top+el.scrollTop-el.clientHeight*.28
 },[q.id,show])
 let prev=0
 const spans=matches.map(({i,end})=>{
  if(i<prev)return null
  const before=t.slice(prev,i)
  prev=end
  return <span key={i}>{before}<mark>{t.slice(i,end)}</mark></span>
 })
 return <section className="passage" ref={root}><strong>Part {q.part} · {q.context!.type}</strong>
 {matches.length>0&&<small>Phần tô sáng là căn cứ chọn đáp án.</small>}
 <p>{spans}{t.slice(prev)}</p></section>
}
export function breakdown(attempts:Attempt[],byTopic=false){
 const buckets=new Map<string,{name:string,n:number,correct:number,answered:number,ms:number,example:Question}>()
 for(const a of attempts)if(a.finished&&a.mode!=='repair')a.questions.forEach((q,j)=>{
  const name='Part '+q.part+(byTopic?' · '+q.topic:'')
  const b=buckets.get(name)??{name,n:0,correct:0,answered:0,ms:0,example:q}
  b.n++
  if(a.choices[j]===q.answer)b.correct++
  if(a.choices[j]){b.answered++;b.ms+=a.times[j]}
  buckets.set(name,b)
 })
 return [...buckets.values()].sort((a,b)=>byTopic?a.correct/a.n-b.correct/b.n:a.name.localeCompare(b.name))
}
export function Analysis({attempts}:{attempts:Attempt[]}){
 const rows=breakdown(attempts,true)
 if(!rows.length)return null
 const weak=rows.find(b=>b.correct<b.n&&recommended(b.example))
 const id=weak&&recommended(weak.example)
 const title=[...supplements.values()].find(l=>l.id===id)?.title
 return <details className="readingStats"><summary>Phân tích theo chủ đề · {rows.length} nhóm</summary>
 {weak&&id&&<Link to={'/lo-trinh?bai='+id}>Nên ôn {title||weak.name} →</Link>}
 {rows.map(b=><div key={b.name}><span>{b.name}</span><b>{b.correct}/{b.n}</b>
 <small>{b.answered?Math.round(b.ms/1000/b.answered)+' giây/câu':'Chưa trả lời'}</small></div>)}
 <small>Nhóm có tỉ lệ đúng thấp nhất xếp trước. Thời gian chỉ tính đến lần chọn đầu tiên, gồm cả lúc rời bài. Lượt sửa lỗi được tách riêng.</small></details>
}
export function ReadingResults({a}:{a:Attempt}){
 if(a.mode==='repair')return <p>Đã cập nhật lịch ôn trong Sổ lỗi.</p>
 const full=a.questions.length===100&&a.questions.every(q=>q.part>=5)
 return <>
 {full&&<p><b>Reading ước lượng · {estimate(a).reading}/495</b><br/>Nội suy tuyến tính từ {score(a).correct} câu đúng. Đây không phải bảng quy đổi chính thức.</p>}
 <div className="readScores">{breakdown([a]).map(b=><div key={b.name}><small>{b.name}</small><b>{b.correct}/{b.n}</b><small>{b.answered?Math.round(b.ms/1000/b.answered)+' giây/câu':'Chưa trả lời'}</small></div>)}</div>
 <Analysis attempts={[a]}/>
 <Link to="/toeic?part=errors">Mở sổ lỗi và lịch ôn →</Link>
 </>
}
