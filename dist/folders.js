export function subjectFolder(deck){
  const subject=(deck.subject||'').trim(),text=(subject+' '+deck.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if((/\btoan\b/.test(text)&&!/an toan|thuat toan/.test(text))||/\ba1 kma\b|\bkma.*\bc[12]\./.test(text))return 'Toán';
  if(/tieng anh|english|tu vung|\btoeic\b|\bielts\b/.test(text))return 'Tiếng Anh';
  if(/triet hoc/.test(text))return 'Triết học';
  if(/lap trinh|programming/.test(text))return 'Lập trình';
  return subject||'Kiến thức khác';
}
export function groupFolders(decks){const groups=new Map();for(const deck of decks){const name=subjectFolder(deck);if(!groups.has(name))groups.set(name,[]);groups.get(name).push(deck)}return [...groups].map(([name,decks])=>({name,decks})).sort((a,b)=>{const order=['Toán','Tiếng Anh','Triết học','Lập trình'];return (order.includes(a.name)?order.indexOf(a.name):99)-(order.includes(b.name)?order.indexOf(b.name):99)||a.name.localeCompare(b.name,'vi')});}
