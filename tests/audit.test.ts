import {it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {parseFile,preview,checkBackup} from '../src/import'
import {dailyLog,defaults,updatePlan} from '../src/daily'
import {charts,interval} from '../src/stats'
import {type Backup,type Goal} from '../src/schema'
import {papers,replay} from '../src/testsEngine'

const empty:Backup={schema:'nho.backup.v1',at:'2027-02-01T00:00:00Z',theme:'auto',decks:[],entries:[],events:[]}
const paper=papers(JSON.parse(readFileSync('samples/toeic.json','utf8')).questions)[0]
const d='2027-02-03'
it('Không chọn âm thầm cột cuối nếu tiêu đề CSV bị trùng',()=>{
 expect(()=>parseFile('a.csv','front,back,back\nabc,one,two')).toThrow()
})
it('Giữ khoảng trắng đầu dòng code khi nhập TSV',()=>{
 const rows=preview(parseFile('a.tsv','front\tback\ttype\nPython\t    return x\tcode'),'d',[]).fresh
 expect(rows[0]).toMatchObject({data:{back:'    return x'}})
})
it('Báo lỗi từng dòng đơn lẻ mà vẫn nhận dòng CSV hợp lệ',()=>{
 const result=preview(parseFile('x.csv','front,back\nA,B\nmissing\nC,D'),'d',[])
 expect(result.fresh.length).toBe(2)
 expect(result.errors.length).toBe(1)
})
it('Từ chối bản sao có nhật ký làm bài thiếu đề gốc',()=>{
 expect(()=>checkBackup({...empty,events:[{id:'e',at:empty.at,itemId:'a',action:'toeic',test:{type:'pick',index:1,choice:'A'}}]})).toThrow()
})
it('Từ chối mục tiêu có hai phiên bản cùng hiệu lực',()=>{
 expect(()=>checkBackup({...empty,plan:{...defaults,goals:[defaults.goals[0],defaults.goals[0]]}})).toThrow()
})
it('Không tính tuần trước khi tạo mục tiêu',()=>{
 const g:Goal={...defaults.goals[3],period:'week',from:d}
 const log=dailyLog([{id:'1',at:empty.at,itemId:'t',action:'focus',amount:1800000}],new Set())
 expect(log.value(g,d).count).toBe(0)
})
it('Không mất số liệu đầu tuần khi chỉnh chỉ tiêu',()=>{
 const g:Goal={...defaults.goals[3],period:'week',from:'2027-02-01'}
 const plan=updatePlan({...defaults,goals:[g]},{...g,target:40},d)
 const log=dailyLog([{id:'1',at:empty.at,itemId:'t',action:'focus',amount:1800000}],new Set())
 expect(charts(plan.goals,log,interval('week',d),d,'2027-02-01')[0].cells[2].detail).toContain('30 / 40')
})
it('Ngày chưa có bài TOEIC không hạ tỷ lệ trước buổi đầu',()=>{
 const events:Backup['events']=[{id:'1',itemId:'t',at:d+'T00:00:00Z',action:'paper',test:{...paper,type:'start',mode:'practice',seconds:0}},
 {id:'2',itemId:'t',at:d+'T00:00:02Z',action:'toeic',test:{type:'pick',choice:'A',index:0}}]
 const log=dailyLog(events,new Set())
 const chart=charts([{...defaults.goals[2],target:1}],log,interval('week',d),d,'2027-02-01')[0]
 expect(chart.percent).toBe(100)
})
it('Câu mới để trống không kế thừa lý do cũ nếu hết giờ',()=>{
 const event=(id:string,itemId:string,test:NonNullable<Backup['events'][number]['test']>)=>({id,itemId,at:'2027-02-03T00:00:0'+id+'Z',test,action:'paper'})
 const {mistakes}=replay([
 event('1','a',{type:'start',...paper,mode:'practice',seconds:0}),
 event('2','a',{type:'pick',index:0,choice:'B'}),
 event('3','a',{type:'reason',index:0,reason:'Đọc sót'}),
 event('4','b',{type:'start',...paper,mode:'exam',seconds:1}),
 event('6','b',{type:'finish'})])
 expect(mistakes[0].reason).toBe('Hết giờ')
})
