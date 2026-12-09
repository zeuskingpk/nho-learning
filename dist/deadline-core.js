import {proficiency} from './adaptive.js';
export const DAY=86400000;
export function validDeadline(value){
  if(value===undefined||value===null)return true;
  if(typeof value!=='object'||typeof value.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value.date)||!Number.isInteger(value.warningDays)||value.warningDays<1||value.warningDays>30)return false;
  const stamp=Date.parse(value.date+'T00:00:00Z');
  return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===value.date&&value.date>='2000-01-01'&&value.date<='2100-12-31';
}
export function deadlineProgress(deck,cards,now=Date.now()){
  if(!deck?.deadline||!validDeadline(deck.deadline))return null;
  const {date,warningDays}=deck.deadline, due=Date.parse(date+'T00:00:00+07:00')+DAY;
  const members=cards.filter(c=>c.deckId===deck.id),total=members.length;
  const mastered=members.filter(c=>{const p=proficiency(c);return p.attempts>0&&p.score>=85;}).length;
  const remaining=total-mastered,complete=total>0&&remaining===0;
  const daysLeft=Math.max(0,Math.ceil((due-now)/DAY));
  const status=complete?'complete':now>=due?'overdue':due-now<=warningDays*DAY?'urgent':'active';
  return {date,due,total,mastered,remaining,complete,daysLeft,status,percent:total?Math.floor(mastered/total*100):0,perDay:remaining?Math.ceil(remaining/Math.max(1,daysLeft)):0};
}
