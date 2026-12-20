import {useEffect,useRef,useState} from 'react'
import Dexie from 'dexie'
import {Volume2} from 'lucide-react'
import {audioKey,command,type Attempt} from './testsEngine'
import type {Question} from './schema'


export function Picture({q}:{q:Question}){
 const [url,set]=useState('')
 const id='picture:'+q.id
 useEffect(()=>{
 let live=true,current=''
 tracks.get(id).then(blob=>{if(live&&blob){current=URL.createObjectURL(blob);set(current)}})
 return ()=>{live=false;if(current)URL.revokeObjectURL(current)}
 },[id])
 if(q.id==='nho-demo-1')return <svg viewBox="0 0 340 174" role="img" aria-label="Minh họa câu nghe" className="picture">
 <rect width="340" height="174" rx="14" fill="#f9ebd4"/>
 <path d="M0 152H340" stroke="#bb9773" strokeWidth="3"/>
 <g stroke="#644127" strokeWidth="7" fill="#fffdf8"><circle cx="170" cy="48" r="32"/><path d="M170 26V48L187 57" fill="none" strokeWidth="4" strokeLinecap="round"/>
 <path d="M84 99V152M256 99V152"/><rect x="70" y="94" width="200" height="10" rx="3" fill="#b87240"/></g></svg>
 return <>{url&&<img className="picture" alt="Hình câu nghe" src={url}/>}<label className="file">{url?'Đổi ảnh':'Chọn hình cho câu này'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
 const f=e.target.files?.[0]
 if(f&&['image/png','image/jpeg','image/webp'].includes(f.type)){
 await tracks.put(f,id);if(url)URL.revokeObjectURL(url);set(URL.createObjectURL(f))
 }
 }}/></label></>
}
const clips=new Dexie('nho-audio')
clips.version(1).stores({tracks:''})
const tracks=clips.table<Blob,string>('tracks')
const sample=(name:string)=>/^course\/[1-4]\.\d{1,2}[abc]?\.mp3$/.test(name)||/^nho-demo-[1-4]\.wav$/.test(name)
const basename=(name:string)=>name.split(/[\\/]/).pop()||name
export function AudioFiles({questions,refresh}:{questions:Question[],refresh?:()=>void}){
 const names=[...new Set(questions.flatMap(q=>q.part<=4&&q.audio_file&&!sample(q.audio_file)?[q.audio_file]:[]))]
 const [note,tell]=useState('')
 if(!names.length)return <small>Thi chỉ nghe một lần. Tải xong âm thanh trước khi phát.</small>
 return <details><summary>Ghép tệp âm thanh · {names.length}</summary>
 <small>Chọn tệp trên máy theo tên trong đề. Tệp nghe được giữ riêng trên thiết bị, không gửi lên GitHub.</small>
 <label className="file">Chọn âm thanh<input type="file" multiple accept="audio/*" onChange={async e=>{
 const files=Array.from(e.currentTarget.files||[])
 try{
 for(const f of files)for(const name of names)if(basename(name)===f.name&&f.type.startsWith('audio/'))await tracks.put(f,name)
 const found=await tracks.bulkGet(names)
 const missing=names.filter((_,i)=>!found[i])
 tell(missing.length?'Còn thiếu '+missing.map(basename).join(', '):'Đã ghép đủ tệp nghe.')
 refresh?.()
 }catch{tell('Không lưu được tệp âm thanh.')}
 }}/></label><small role="status">{note||names.map(basename).join(', ')}</small></details>
}
export function Listening({a,i}:{a:Attempt,i:number}){
 const q=a.questions[i],name=q.audio_file,script=q.context?.text
 const single=a.mode==='exam'&&!a.finished
 const used=single&&a.played.includes(audioKey(q))
 const [src,set]=useState(''),[version,bump]=useState(0),[busy,lock]=useState(false),[error,warn]=useState('')
 const player=useRef<HTMLAudioElement>(null)
 useEffect(()=>{
  const element=player.current
  return ()=>element?.pause()
 },[src])
 useEffect(()=>{
 let url='',live=true
 set('');warn('');lock(false)
 if(name){
 if(sample(name))set('./'+name)
 else tracks.get(name).then(file=>{if(file&&live){url=URL.createObjectURL(file);set(url)}}).catch(()=>warn('Không đọc được tệp.'))
 }
 return ()=>{live=false;if(url)URL.revokeObjectURL(url);window.speechSynthesis?.cancel()}
 },[name,version])
 async function play(){
 if(busy||used)return
 lock(true);warn('')
 try{
 if(src&&player.current){
 const el=player.current
 await el.play()
 if(single)try{await command(a.id,{type:'listen',index:i})}catch{el.pause();throw Error()}
 }else if(script&&window.speechSynthesis){
 const utter=new SpeechSynthesisUtterance(script)
 utter.lang='en-US';utter.rate=.92
 utter.onend=()=>lock(false)
 utter.onerror=()=>{lock(false);warn('Không phát được giọng đọc. Hãy kiểm tra giọng tiếng Anh trên máy.')}
 if(single)utter.onstart=()=>{command(a.id,{type:'listen',index:i}).catch(()=>{window.speechSynthesis.cancel();lock(false);warn('Không ghi được lượt nghe.')})}
 window.speechSynthesis.speak(utter)
 }else throw Error()
 }catch{warn('Không phát được. Kiểm tra tệp nghe hoặc giọng đọc.');lock(false)}
 }
 return <div className="listening">
 {src&&<audio src={src} ref={player} preload="auto" onEnded={()=>lock(false)} onError={()=>{lock(false);warn('Không đọc được âm thanh. Kiểm tra định dạng tệp.')}}/>}
 <div className="row"><button onClick={play} disabled={busy||!!used||(!src&&!script)}><Volume2 size={18}/>{busy?'Đang phát…':used?'Đã nghe':src?'Phát âm thanh':'Nghe giọng đọc'}</button>
 <small>{single?'Thi · Nghe một lần':'Có thể nghe lại'}</small></div>
 {!src&&name&&!sample(name)&&<AudioFiles questions={[q]} refresh={()=>bump(n=>n+1)}/>}
 {!src&&!script&&!name&&<small>Đề thiếu tệp nghe và lời thoại.</small>}
 {error&&<small role="alert">{error}</small>}
 </div>
}
