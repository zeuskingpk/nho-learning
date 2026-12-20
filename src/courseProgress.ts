export const stages=['Làm quen','Chọn nghĩa','Nghe và gõ','Tự nhớ từ']
export function stageCounts(levels:number[]){
 return stages.map((_,i)=>levels.filter(level=>level>i).length)
}
