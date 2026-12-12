const keyFormat=/^(?:test-(?:[1-9]|1\d|2[0-7])|homework-1[1-4])\/[0-9]$/;
const validAnswers=answers=>answers&&typeof answers==='object'&&!Array.isArray(answers)&&
  Object.keys(answers).length<=100&&Object.entries(answers).every(([number,value])=>/^\d{1,3}$/.test(number)&&typeof value==='string'&&value.length<=500);
const validPractice=row=>{
  if(row.practice===undefined)return true;
  const p=row.practice;
  return p&&/^test-/.test(row.key)&&Object.keys(row.answers).length===1&&
    typeof p.run==='string'&&/^[\w-]{1,100}$/.test(p.run)&&
    ['lesson','mistakes'].includes(p.mode)&&(p.correct===null||typeof p.correct==='boolean');
};
const validAttempt=row=>row?.version===1&&typeof row.id==='string'&&/^[\w-]{1,100}$/.test(row.id)&&
  keyFormat.test(row.key)&&Number.isSafeInteger(row.time)&&row.time>=0&&row.time<=8640000000000000&&validAnswers(row.answers)&&validPractice(row);

export function validateToeicAttempts(state){
  if(state.toeicAttempts===undefined)return;
  const rows=state.toeicAttempts;
  if(!Array.isArray(rows)||!rows.every(validAttempt)||new Set(rows.map(row=>row.id)).size!==rows.length)
    throw Error('Lịch sử TOEIC trong bản sao lưu không hợp lệ.');
}

export function latestToeicAttempt(rows,key){
  return (rows||[]).reduce((latest,row)=>!row.practice&&row.key===key&&(!latest||row.time>latest.time||row.time===latest.time&&row.id>latest.id)?row:latest,null);
}

export async function legacyToeicAttempts(data,storage){
  const attempts=[];
  for(const unit of [...data.tests,...data.listening]){
    const groups=unit.tracks||unit.groups;
    for(const [index,group] of groups.entries()){
      const key=unit.id+'/'+index;
      try{
        const indexed=JSON.parse(storage.getItem('nho:toeic-650:v2:'+key));
        const old=indexed||JSON.parse(storage.getItem('nho:toeic-650:'+key));
        if(!old?.done)continue;
        const answers=Object.fromEntries(group.questions.map(({number})=>{
          const legacyIndex=group.keys.findIndex(([n])=>n===number);
          const value=old.answers?.[indexed?number:legacyIndex];
          return [number,typeof value==='string'?value.slice(0,500):''];
        }).filter(([,value])=>value.trim()));
        if(!Object.keys(answers).length)continue;
        const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([key,answers])));
        const id='toeic-legacy-'+Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
        attempts.push({version:1,id,key,time:0,answers});
      }catch{/* Ignore an unreadable local entry without removing it. */}
    }
  }
  return attempts;
}
