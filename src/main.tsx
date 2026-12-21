import {ReadingPanel} from './ReadingPanel'
import {WidgetPanel} from './WidgetPanel'
import {UpdatePanel} from './UpdatePanel'
import {AutoPanel,SyncState} from './AutoPanel'
import {useAutoSync,syncNow} from './autoSync'
import {Course,useCourse} from './Course'
import {Anna} from './Anna'
import {Study} from './Study'
import {Research} from './Research'
import { useEffect, useMemo, useRef, useState } from 'react'
import {useWidget} from './native'
import {Toeic} from './Toeic'
import {replay,command,expired,fullExam,splitAt} from './testsEngine'
import { createRoot } from 'react-dom/client'
import { useNavigate, HashRouter, NavLink, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { House, Route as RouteIcon, Layers, Headphones, LibraryBig, ChartNoAxesColumn, Settings, Sun, Moon, Monitor, CalendarDays, ArrowUpRight, Import, X, BookOpen, NotebookText, Files, ChevronRight } from 'lucide-react'
import '@fontsource-variable/manrope'
import './style.css'
import './library.css'
import './fire.css'
import {useLibrary,due,type Store} from './db'
import {Importer,BackupPanel} from './Transfer'
import {Decks} from './Decks'
import {Review} from './Review'
import {Home,useDaily} from './Home'
import {Focus,Exam} from './Focus'
import {Flame} from 'lucide-react'
import {Progress} from './Progress'
import {Favorites} from './Favorite'

const pages = [
  { path:'/', title:'Hôm nay', icon:House, heading:'Bắt đầu cùng Nhớ', copy:'Thêm từ vựng, bộ thẻ hoặc đề TOEIC đầu tiên để bắt đầu học theo cách của bạn.' },
  { path:'/lo-trinh', title:'Lộ trình', icon:RouteIcon, heading:'TOEIC Reading', copy:'Học từ mới và luyện câu theo từng bài.' },
  { path:'/on-tap', title:'Ôn tập', icon:Layers, heading:'Chưa có thẻ để ôn', copy:'Khi bạn thêm từ vựng, ngữ pháp hoặc thẻ môn học, các thẻ cần ôn sẽ xuất hiện ở đây.' },
  { path:'/toeic', title:'Luyện TOEIC', icon:Headphones, heading:'Chưa có đề TOEIC', copy:'Thêm câu hỏi TOEIC để chuẩn bị cho buổi luyện tập đầu tiên.' },
  { path:'/bo-the', title:'Bộ thẻ', icon:LibraryBig, heading:'Chưa có bộ thẻ nào', copy:'Bắt đầu với một bộ thẻ cho môn bạn đang học, từ công thức toán đến đoạn mã.' },
  { path:'/tien-do', title:'Tiến độ', icon:ChartNoAxesColumn, heading:'Chưa có lịch sử học', copy:'Sau buổi học đầu tiên, bạn sẽ thấy tiến độ của mình tại đây.' },
]
const collections = [
  {name:'Từ vựng', unit:'từ', icon:BookOpen, to:'/on-tap'},
  {name:'Ngữ pháp', unit:'chủ điểm', icon:NotebookText, to:'/on-tap?tab=grammar'},
  {name:'TOEIC', unit:'câu', icon:Headphones, to:'/toeic'},
  {name:'Bộ thẻ', unit:'bộ', icon:Files, to:'/bo-the'}
]
const themes = [
  {id:'auto', name:'Theo hệ thống', icon:Monitor},
  {id:'light', name:'Thu sáng', icon:Sun},
  {id:'dark', name:'Thu đêm', icon:Moon}
]
const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'Asia/Ho_Chi_Minh'
})
function TodayDate(){
  const [now,setNow] = useState(new Date())
  useEffect(()=>{
    const timer = setInterval(()=>setNow(new Date()),30000)
    return ()=>clearInterval(timer)
  },[])
  return <div className="date"><CalendarDays size={17}/>{dateFormat.format(now)}</div>
}
function Library({store,upload}:{store:Store,upload:()=>void}){
  const counts=['items','points','questions'].map(k=>store.entries.filter(e=>e.kind===k).length).concat(store.decks.length)
  return <section className="library">
    <div className="row"><h2>Kho học liệu</h2>{store.entries.some(e=>['items','cards','points'].includes(e.kind)||e.kind==='questions')&&<button className="addGoal" onClick={upload}><Import size={17}/>Nhập học liệu</button>}</div>
    <div className="grid">{collections.map(({name,unit,icon:Icon,to},i)=>
      <Link key={name} to={to}>
        <span className="tile"><Icon/></span>
        <div><strong>{name}</strong><small>{counts[i]} {unit}</small></div>
        <ArrowUpRight className="arrow" size={19}/>
      </Link>
    )}</div>
  </section>
}
function WaitForProgress({count,children}:{count:number,children:React.ReactNode}){
 const [expected,expect]=useState<number>()
 useEffect(()=>{
  let live=true
  syncNow().then(n=>{if(live)expect(n)})
  const timeout=setTimeout(()=>{live=false;expect(0)},6500)
  return ()=>{live=false;clearTimeout(timeout)}
 },[])
 return expected===undefined||count<expected?<p>Đang lấy tiến độ mới nhất…</p>:children
}
function App(){
 useAutoSync()
  const {state:raw,failed,ready}=useLibrary()
  const navigate=useNavigate()
  const {store,course,units,failed:courseFailed}=useCourse(raw)
  const [target,setTarget]=useState<string>()
  const [notice,tell]=useState('')
  const [session,bump]=useState(0)
  const daily=useDaily(store)
  useWidget(store,daily,ready&&units.length>0&&!courseFailed&&!failed)
  const tests=useMemo(()=>{
   const {attempts,mistakes,scheduled}=replay(store.events)
   return {scheduled,attempts:attempts.filter(a=>a.questions.every(q=>q.part>=5)),mistakes:mistakes.filter(m=>m.question.part>=5)}
  },[store.events])
  useEffect(()=>{
    const running=tests.attempts.filter(a=>a.end&&!a.finished)
    if(!running.length)return
    const check=()=>{
      for(const a of running)if(fullExam(a)&&!expired(a,Date.now())&&a.current<100&&Date.now()>=splitAt(a))command(a.id,{type:'move',index:100}).catch(()=>tell('Không chuyển được phần thi.'))
      else if(expired(a,Date.now()))command(a.id,{type:'finish'}).catch(()=>tell('Không tự nộp được. Hãy kiểm tra bộ nhớ.'))
    }
    check()
    const timer=setInterval(check,500)
    document.addEventListener('visibilitychange',check)
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check)}
  },[tests])
  const path = useLocation().pathname
  const page = pages.find(p=>p.path===path) ?? pages[0]
  const [theme,setTheme] = useState(()=>{
    try {return themes.find(t=>t.id===localStorage.getItem('theme'))?.id ?? 'auto'}
    catch {return 'auto'}
  })
  const [panel,setPanel] = useState<'settings'|'import'>('settings')
  const dialog = useRef<HTMLDialogElement>(null)
  function open(next:typeof panel,id?:string){
    setTarget(id)
    bump(n=>n+1)
    tell('')
    setPanel(next)
    dialog.current?.showModal();dialog.current?.scrollTo(0,0)
  }
  useEffect(()=>{
    document.title = page.title+' · Nhớ'
    tell('')
    window.scrollTo(0,0)
  },[page,path])
  useEffect(()=>{
    document.documentElement.dataset.theme = theme
    try {localStorage.setItem('theme',theme)} catch { /* session only */ }
  },[theme])
  return <>
    <aside>
      <Link to="/" className="brand"><img src="./icon.svg" alt=""/>Nhớ</Link>
      <nav aria-label="Điều hướng chính">{pages.map(({path,title,icon:Icon})=>
        <NavLink key={path} to={path} end><Icon size={22}/>{path==='/toeic'?<span><span className="navVerb">Luyện </span>TOEIC</span>:title}</NavLink>
      )}</nav>
      <button className="theme" onClick={()=>open('settings')}><Sun size={20}/>{themes.find(t=>t.id===theme)?.name}<ChevronRight size={16}/></button>
    </aside>
    <main>
      <header>
        <div><h1>{path==='/khoa-f'?'Bài tập từ vựng':path==='/hoc-ngay'?'Học ngay':path==='/hoc-lieu'?'Học liệu':page.title}</h1><TodayDate/></div>
        <div className="actions">
          <div className="streak" title="Chuỗi ngày có hoạt động học" aria-label={daily.chain+' ngày học liên tiếp'}><Flame size={18}/>{daily.chain} <span>ngày</span></div>
          <Focus store={store} notify={tell}/>
          <button aria-label="Đổi sáng tối" onClick={()=>setTheme(
            theme==='dark'||(theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'light':'dark'
          )}><Moon className="moon"/><Sun className="sun"/></button>
          <button aria-label="Cài đặt" onClick={()=>open('settings')}><Settings/></button>
        </div>
      </header>
      {failed&&<p role="alert">Không mở được IndexedDB. Hãy cho phép lưu dữ liệu trang web.</p>}
      {due(store)&&<button className="outline" onClick={()=>open('settings')}>Đã 7 ngày hoặc hơn · Sao lưu ngay</button>}
      {notice&&<button className="notice" onClick={()=>tell('')}>{notice}<X size={16}/></button>}
      <Favorites.Provider value={store.favorites}>
       {courseFailed&&<p role="alert">Chưa tải được khóa học. <button onClick={()=>location.reload()}>Tải lại</button></p>}
      <Routes>
        <Route path="/lo-trinh" element={ready?<Course store={store} units={units} tests={tests} settings={()=>open('settings')}/>:failed?null:<p>Đang đọc tiến độ…</p>}/>
        <Route path="/khoa-f" element={<Anna course={course}/>}/>
        <Route path="/thu-vien" element={<Study/>}/><Route path="/hoc-ngay" element={ready?<WaitForProgress count={store.events.length}><Course key="direct" direct store={store} units={units} tests={tests} settings={()=>open('settings')}/></WaitForProgress>:failed?null:<p>Đang đọc tiến độ…</p>}/>
        <Route path="/hoc-lieu" element={<Research/>}/>
        <Route path="/" element={<><SyncState open={()=>open('settings')}/><Home store={store} tests={tests} daily={daily} upload={()=>open('import')} settings={()=>open('settings')}/><Library store={store} upload={()=>open('import')}/></>}/>
        <Route path="/toeic" element={<Toeic store={store} tests={tests} upload={()=>open('import')}/>}/>
        <Route path="/bo-the" element={<Decks store={store} upload={id=>open('import',id)}/>}/>
        <Route path="/on-tap" element={<Review store={store} upload={()=>open('import')}/>}/>
        <Route path="/tien-do" element={<Progress store={store} daily={daily} tests={tests} upload={()=>open('import')}/>}/>
        <Route path="*" element={<Navigate replace to="/"/>}/>
      </Routes>
      </Favorites.Provider>
    </main>
    <dialog ref={dialog} aria-labelledby="panel-title" onClose={()=>bump(n=>n+1)}>
      <div className="row"><h2 id="panel-title">{panel==='settings'?'Cài đặt':'Nhập học liệu'}</h2>
        <button aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      {panel==='settings'?<>
        <UpdatePanel/>
        <WidgetPanel key={'widget'+session}/>
        <ReadingPanel key={'reading'+session} theme={theme} installed={!!course} close={()=>{dialog.current?.close();navigate('/lo-trinh')}}/>
        <AutoPanel key={"cloud"+session}/>
        <Exam key={'exam'+session+JSON.stringify(store.plan)} store={store} done={()=>{tell('Đã lưu mục tiêu TOEIC.');dialog.current?.close()}}/>
        <p>Thư viện riêng</p>
        <Link to="/thu-vien" onClick={()=>dialog.current?.close()}>Học liệu bổ sung</Link>
        <Link to="/hoc-lieu" onClick={()=>dialog.current?.close()}>Danh mục và ghi công</Link>
        <p>Giao diện</p>
        {themes.map(({id,name,icon:Icon})=>
          <button className="choice" key={id} aria-pressed={theme===id} onClick={()=>setTheme(id)}>
            <Icon size={20}/>{name}
          </button>)}
        <BackupPanel key={session} store={raw} theme={theme} finish={t=>{if(t!=='sync')setTheme(t);tell(t==='sync'?'Đã đồng bộ kho riêng.':'Đã khôi phục kho học liệu.');dialog.current?.close()}}/>
      </>:<Importer key={session} store={raw} target={target} done={msg=>{tell(msg);dialog.current?.close()}}/>}
    </dialog>
  </>
}
createRoot(document.getElementById('root')!).render(<HashRouter><App/></HashRouter>)
