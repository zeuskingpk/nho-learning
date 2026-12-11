import {productionById} from './production-content.js';

export const wordCount=text=>(text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length;
const idOk=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
const content=(value,max)=>typeof value==='string'&&value.length<=max;

export function validateProductionAttempts(state){
  if(state.productionAttempts===undefined)return;
  const fail=()=>{throw Error('Lịch sử luyện viết và nói trong bản sao lưu không hợp lệ.');};
  if(!Array.isArray(state.productionAttempts))fail();
  const ids=new Set();
  for(const a of state.productionAttempts){
    if(a?.version!==1||!idOk(a.id)||ids.has(a.id)||!idOk(a.lessonId)||
        !['write','speak'].includes(a.kind)||!Number.isSafeInteger(a.time)||a.time<0||a.time>8640000000000000||
        !Array.isArray(a.checked)||a.checked.length>8||new Set(a.checked).size!==a.checked.length||
        !a.checked.every(i=>Number.isInteger(i)&&i>=0&&i<8)||!content(a.notes,1500))fail();
    const lesson=productionById.get(a.lessonId);
    if(lesson&&(lesson.kind!==a.kind||a.checked.some(i=>i>=lesson.checklist.length)))fail();
    if(a.kind==='write'&&(!content(a.text,10000)||!wordCount(a.text)))fail();
    if(a.kind==='speak'&&(!idOk(a.recordingId)||!Number.isInteger(a.seconds)||a.seconds<1||a.seconds>120))fail();
    ids.add(a.id);
  }
}

export function createProductionAttempt(lesson,{id,time,checked=[],notes='',text='',recordingId,seconds}){
  const attempt={version:1,id,lessonId:lesson.id,kind:lesson.kind,time,checked:[...new Set(checked)],notes,
    ...(lesson.kind==='write'?{text:text.trim()}:{recordingId,seconds})};
  validateProductionAttempts({productionAttempts:[attempt]});
  return attempt;
}
