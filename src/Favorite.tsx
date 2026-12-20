import {createContext,useContext,useState} from 'react'
import {Star} from 'lucide-react'
import {toggleFavorite} from './db'

export const Favorites=createContext<string[]>([])
export function Favorite({id}:{id:string}){
 const starred=useContext(Favorites).includes(id)
 const [error,setError]=useState(false)
 const name=starred?'Bỏ yêu thích':'Thêm vào yêu thích'
 return <button className="star" type="button" title={name} aria-label={name} aria-pressed={starred}
  onClick={async()=>{try{await toggleFavorite(id);setError(false)}catch{setError(true)}}}>
  <Star size={20} fill={starred?'currentColor':'none'}/>{error&&<small role="alert">Không lưu được</small>}
 </button>
}
