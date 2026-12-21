import {Analysis} from './ReadingResults'
import {useMemo,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {ArrowRight,BookOpen,CalendarCheck,ChevronLeft,ChevronRight,ClipboardCheck,Import,Star} from 'lucide-react'
import type {Store} from './db'
import {distance,monday,shift,vietnamDate} from './daily'
import type {useDaily} from './Home'
import {type Tests,modes,resumeLink} from './Toeic'
import {score} from './testsEngine'
import {charts,history,interval,mastered,partStats,type Period} from './stats'
import {Favorite} from './Favorite'
import {Formula} from './Decks'
import {key,label} from './import'
import type {Entry} from './schema'
import './progress.css'

const periods={week:'Tuần',month:'Tháng',term:'Học kỳ',year:'Năm'}
const fmt=(d:string)=>d.split('-').reverse().join('/')
const short=(d:string)=>fmt(d).slice(0,5)
const when=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'})
const days=['T2','T3','T4','T5','T6','T7','CN']
const types={items:'Từ vựng',points:'Ngữ pháp',questions:'TOEIC',cards:'Bộ thẻ',passages:'Đoạn văn'}

function Saved({e}:{e:Entry}){
 const title=e.kind==='items'?e.data.word:label(e)
 return <div className="saved"><details><summary>{title}<small>{types[e.kind]}</small></summary>
 {e.kind==='items'?<><strong>{e.data.ipa} · {e.data.meaning_vi}</strong><p>{e.data.example_en}<br/>{e.data.example_vi}</p></>:
 e.kind==='points'?<><strong>{e.data.formula}</strong><p>{e.data.rule_vi}</p></>:
 e.kind==='questions'?<><strong>{e.data.answer} · {e.data.options[e.data.answer]}</strong><p>{e.data.explanation_vi}</p></>:
 e.kind==='cards'?<>
 {e.data.type==='formula'&&<Formula value={e.data.latex}/>}
 {e.data.type==='code'?<pre>{e.data.back}</pre>:<p>{e.data.back}</p>}
 <small>{[e.data.conditions,e.data.example].filter(Boolean).join(' · ')}</small>
 <Link to={'/bo-the?deck='+encodeURIComponent(e.deck)}>Mở bộ thẻ <ArrowRight size={16}/></Link></>:null}
 </details><Favorite id={key(e)}/></div>
}
function Heat({chart,period}:{chart:ReturnType<typeof charts>[number],period:Period}){
 const {goal,cells,total,completed,percent}=chart
 const [hint,setHint]=useState('')
 const offset=distance(monday(cells[0].day),cells[0].day)
 const compact=period==='term'||period==='year'
 const caption=total?completed+' / '+total+' '+(goal.period==='week'?'tuần':'ngày')+' đạt mục tiêu':goal.source==='due'?'Không có thẻ đến hạn':'Chưa có dữ liệu'
 return <section className={'heat tint '+goal.color}>
 <div className="row"><h3>{goal.name}</h3><strong>{percent===null?'—':percent+'%'}</strong></div>
 <small>{hint||caption}</small>
 {compact&&<div className="termMonths" aria-hidden="true" style={{gridTemplateColumns:'repeat('+Math.ceil((cells.length+offset)/7)+',minmax(0,1fr))'}}>
 {cells.map((c,i)=>c.day.endsWith('-01')&&<span key={c.day} style={{gridColumn:Math.floor((i+offset)/7)+1}}>{period==='year'?'':'Th '}{Number(c.day.slice(5,7))}</span>)}
 </div>}
 <div className={'heatgrid '+(period==='year'?'term year':period)} onMouseLeave={()=>setHint('')} aria-hidden="true">
 {!compact&&days.map(d=><span key={d}>{d}</span>)}
 {Array.from({length:offset},(_,n)=><span key={n}/>)}
 {cells.map(c=>{
  const text=fmt(c.day)+' · '+c.detail
  return <div key={c.day} title={text} onMouseEnter={()=>setHint(text)} onClick={()=>setHint(text)} data-level={c.ratio<0?'none':c.ratio===0?'0':c.ratio<.5?'1':c.ratio<1?'2':'3'}>
   {!compact&&Number(c.day.slice(-2))}
  </div>
 })}
 </div>
 <details><summary>Chi tiết từng ngày</summary><div className="dateList">
 {cells.map(c=><div className="row" key={c.day}><time dateTime={c.day}>{fmt(c.day)}</time><span>{c.detail}</span></div>)}
 </div></details>
 </section>
}
export function Progress({store,tests,daily,upload}:{store:Store,tests:Tests,daily:ReturnType<typeof useDaily>,upload:()=>void}){
 const {today,log}=daily
 const [params,set]=useSearchParams()
 const p=params.get('period')
 const period:Period=p==='year'||p==='term'||p==='month'?p:'week'
 const requested=params.get('day')||''
 const anchor=/^\d{4}-\d{2}-\d{2}$/.test(requested)&&requested>='1900-01-01'&&requested<=today&&Number.isFinite(Date.parse(requested))?requested:''
 const go=(day:string)=>set({period,day:day>today?today:day},{replace:true})
 const choose=(value:Period)=>set({period:value},{replace:true})
 const range=useMemo(()=>interval(period,anchor||today),[period,anchor,today])
 const end=range.end>today?today:range.end
 const first=useMemo(()=>[store.since,...store.events.map(e=>e.at),store.timer?.started?new Date(store.timer.started).toISOString():undefined]
  .reduce<string>((d,s)=>s&&vietnamDate(new Date(s))<d?vietnamDate(new Date(s)):d,today),[store.since,store.events,store.timer,today])
 const results=useMemo(()=>history(tests.attempts,range),[tests,range])
 const parts=useMemo(()=>partStats(results).filter(p=>p.part>=5),[results])
 const pending=parts.filter(p=>!p.total&&!store.entries.some(e=>e.kind==='questions'&&e.data.part===p.part)&&p.part!==5)
 const partRow=(p:typeof parts[number])=><div key={p.part} className="partLine" data-part={p.part} data-empty={!p.total}>
 <strong>Part {p.part}</strong>
 <div><div className="row"><small>{p.total?p.correct+'/'+p.total+' đúng':'Chưa có dữ liệu'}</small><b>{p.accuracy===null?'—':p.accuracy+'%'}</b></div>
 {p.total>0&&<progress value={p.accuracy??0} max={100} aria-label={'Độ chính xác Part '+p.part}/>}</div>
 <small>{p.seconds===null?'—':p.seconds.toLocaleString('vi-VN')+' giây/câu'}</small>
 <Link to={'/toeic?part='+p.part}>Luyện tập <ArrowRight size={15}/></Link>
 </div>
 const words=useMemo(()=>mastered(store.events,store.entries,end),[store.events,store.entries,end])
 const maps=useMemo(()=>charts(store.plan.goals,log,range,today,first),[store.plan,log,range,today,first])
 const saved=store.entries.filter(e=>store.favorites.includes(key(e)))
 const completed=results.filter(a=>a.finished&&a.mode!=='repair').length
 const current=range.end>=today
 const title=period==='year'?'Năm '+range.start.slice(0,4):period==='week'?short(range.start)+' – '+fmt(range.end):period==='month'?'Tháng '+Number(range.start.slice(5,7))+'/'+range.start.slice(0,4):'Tháng '+Number(range.start.slice(5,7))+'–'+Number(range.end.slice(5,7))+'/'+range.start.slice(0,4)
 return <section className="statsPage">
 <div className="periodBar">
 <div className="chips">{(Object.keys(periods) as Period[]).map(k=><button key={k} aria-pressed={k===period} onClick={()=>choose(k)}>{periods[k]}</button>)}</div>
 <div className="row"><button aria-label="Kỳ trước" disabled={range.start<='1901-01-01'} onClick={()=>go(shift(range.start,-1))}><ChevronLeft/></button>
 <strong>{title}</strong><button aria-label="Kỳ sau" disabled={current} onClick={()=>go(shift(range.end,1))}><ChevronRight/></button></div>
 </div>
 {!current&&<button className="backtoday" onClick={()=>go('')}>Về kỳ hiện tại</button>}
 {!store.events.length&&!store.timer&&<div className="startStats"><div><h3>Chưa có lịch sử học</h3><small>Tiến độ sẽ hiện sau hoạt động đầu tiên.</small></div>
 {store.entries.length?<Link className="outline" to="/">Về Hôm nay <ArrowRight size={16}/></Link>:<button className="primary" onClick={upload}><Import size={17}/>Nhập học liệu</button>}</div>}
 <div className="metrics">
 <div><CalendarCheck size={19}/><strong>{range.dates.filter(d=>d<=today&&log.active.has(d)).length}</strong><small>Ngày học</small></div>
 <div><ClipboardCheck size={19}/><strong>{completed}</strong><small>Bài đã nộp</small></div>
 <div><BookOpen size={19}/><strong>{words}</strong><small>Từ thuần thục</small></div>
 </div>
 <small>Từ thuần thục tính đến {fmt(end)} · Đã học xong L3 và ôn đúng 3 lần liên tiếp theo lịch.</small>
 <div className="goalHeading"><h2>Mức hoàn thành mục tiêu</h2>
 {!!maps.length&&<div className="legend"><span><i/>Chưa áp dụng</span><span><i/>Chưa làm</span><span><i/>Đang học</span><span><i/>Đã đạt</span></div>}</div>
 {maps.length?<div className="heats">{maps.map(c=><Heat key={c.goal.id+period+range.start} chart={c} period={period}/>)}</div>:<small>Không có mục tiêu trong kỳ này.</small>}
 <h2>Độ chính xác TOEIC</h2>
 <Analysis attempts={results}/>
 <div className="statsBox accuracy">{parts.filter(p=>!pending.includes(p)).map(partRow)}
 {!!pending.length&&<details key={period+range.start}><summary>{pending.length} Part khác chưa có dữ liệu</summary>
 {pending.map(partRow)}</details>}</div>
 <small>Độ chính xác tính cả câu bỏ trống trong bài đã nộp. Thời gian trung bình chỉ tính câu đã trả lời. Lượt sửa lỗi được tách riêng.</small>
 <div className="historyGrid">
 <section><h2>Lịch sử làm bài <b>{results.length}</b></h2><div className="statsBox">
 {!results.length&&<small>Chưa có lượt làm bài trong kỳ này.</small>}
 {results.map(a=><Link className="resultLink" key={a.id} to={resumeLink(a.id)} state={{fromProgress:true}}>
 <div><strong>{a.title}</strong><small>{modes[a.mode]} · {when.format(a.finished||a.started)}</small></div>
 <span>{a.finished?score(a).correct+'/'+a.questions.length+' đúng':'Tiếp tục'}</span><ArrowRight size={16}/></Link>)}
 </div></section>
 <section><h2><Star size={19}/> Yêu thích <b>{saved.length}</b></h2>
 <div className="statsBox">{!saved.length?<small>Chạm ngôi sao ở thẻ, câu ôn hoặc bài TOEIC để lưu tại đây.</small>:saved.map(e=><Saved e={e} key={key(e)}/>)}</div>
 <small>Hiển thị mọi mục đã lưu, không giới hạn theo kỳ.</small></section>
 </div>
 </section>
}
