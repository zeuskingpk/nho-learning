import fs from 'node:fs';
import {reconcileCompanion,companionStats,studyDay} from '../../dist/companion-core.js';
import {deadlineProgress} from '../../dist/deadline-core.js';
const now=Date.parse('2026-12-10T16:59:59Z'),day=86400000;
const cases=[];
function add(name,input,time=now){const s=reconcileCompanion(structuredClone(input)),p=companionStats(s,time);cases.push({name,now:time,payload:s,expected:{total:s.cards.length,mastered:s.cards.filter(c=>c.proficiency?.attempts>0&&c.proficiency.score>=85).length,english:p.current,xp:p.xp,streak:p.streak,studiedToday:p.studiedToday,todayCount:s.logs.filter(l=>studyDay(l.time)===studyDay(time)).length,deadlines:s.decks.filter(d=>d.deadline).map(d=>({...deadlineProgress(d,s.cards,time)})).sort((a,b)=>Number(a.complete)-Number(b.complete)||a.due-b.due)}});}
const decks=[{id:'en',name:'English',subject:'Tiếng Anh',englishSide:'front',deadline:{date:'2026-12-10',warningDays:3}},{id:'back',name:'English backwards',subject:'Tiếng Anh',englishSide:'back'},{id:'math',name:'Toán A1',subject:'Toán',deadline:{date:'2026-12-09',warningDays:3}},{id:'empty',name:'Lập trình',subject:'Lập trình',deadline:{date:'2026-12-30',warningDays:2}}];
const card=(id,deckId,front,back,score,attempts=5)=>({id,deckId,front,back,proficiency:{score,attempts,lastAnswerAt:now}});
const payload={version:1,decks,cards:[card('a','en','Apple!','Táo',85),card('b','en','apple','Táo',90),card('c','en','banana','Chuối',84),card('d','back','Chuối','banana',100),card('e','math','x^2','2x',100),card('f','en','new','Mới',100,0)],logs:[{time:now},{time:now-day},{time:now-2*day}],settings:{}};
add('duplicates, configured English side, due today, math complete',payload);
add('next day offline recomputes mood and warning',payload,now+2);
const broken=structuredClone(payload);broken.logs=[{time:now-2*day}];broken.cards[0].proficiency.score=60;broken.companion={version:1,days:[],awards:[{key:'apple',word:'Apple',at:now-3*day}]};add('broken streak and retained lifetime EXP',broken);
add('empty legacy snapshot',{version:1,decks:[],cards:[],logs:[],settings:{}});
const attempt=structuredClone(payload);attempt.logs=[];attempt.exerciseAttempts=[{status:'submitted',finishedAt:now,answers:{q:'A'}}];add('exercise holds flame but no review count',attempt);
fs.mkdirSync('android-widget/app/src/test/resources',{recursive:true});fs.writeFileSync('android-widget/app/src/test/resources/web-parity.json',JSON.stringify(cases,null,2));console.log(cases.length+' synthetic web/native parity fixtures');
