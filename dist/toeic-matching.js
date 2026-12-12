const roundSize=5;

export function matchingRounds(questions){
  const rounds=[];
  for(const question of questions){
    const previous=rounds.at(-1);
    if(!previous||previous.length===roundSize||previous.some(item=>
      item.answer===question.answer||item.options[item.answer]!==question.options[item.answer])){
      rounds.push([question]);
    }else previous.push(question);
  }
  return rounds;
}

export function matchingOptions(questions,answers){
  const bank=new Map();
  for(const question of questions){
    const {options,answer,number}=question;
    const keys=Object.hasOwn(options,answer)?[answer,answers[number]]:Object.keys(options);
    for(const key of keys)if(Object.hasOwn(options,key))bank.set(key,options[key]);
  }
  const options=[...bank].sort(([a],[b])=>a.localeCompare(b));
  if(options.length>1&&questions.every(({answer},i)=>answer===options[i]?.[0]))options.push(options.shift());
  return options;
}

export function connectMatch(answers,numbers,left,right){
  const updated={...answers};
  if(updated[left]===right)delete updated[left];
  else{
    for(const number of numbers)if(updated[number]===right)delete updated[number];
    updated[left]=right;
  }
  return updated;
}

export function matchingBoard(questions,answers,done,esc){
  const options=matchingOptions(questions,answers);
  const tiles=(left,right)=>{
    const button=(side,key,text)=>key===undefined?'':`<button type="button" data-match-${side}="${esc(key)}"${done?' disabled':' aria-pressed="false"'} class="match-tile match-${side}"><span>${esc(text)}</span></button>`;
    return button('left',left?.number,left?.prompt)+button('right',right?.[0],right?.[1]);
  };
  return `<div class="match-activity">
    ${done?'':'<p class="sub match-instructions">Chạm một ô từ, rồi chạm ô nghĩa. Chạm lại hai ô đã ghép để bỏ nối.</p>'}
    <div class="match-board" aria-label="Nối từ tiếng Anh với nghĩa tiếng Việt">
      <span class="match-left match-label">Tiếng Anh</span><span class="match-right match-label">Nghĩa tiếng Việt</span>
      <svg class="match-lines" width="100%" height="100%" aria-hidden="true"></svg>
      ${Array.from({length:Math.max(questions.length,options.length)},(_,i)=>tiles(questions[i],options[i])).join('')}
    </div><p class="match-status" role="status"></p>
    ${done?`<ul class="match-review">${questions.map(({number,prompt,options,answer})=>{
      const entered=answers[number];
      const known=Object.hasOwn(options,answer);
      const status=!entered?'Bỏ trống':!known?'Chưa có đáp án':entered===answer?'✓ Đúng':'✗ Sai';
      return `<li><strong>${esc(prompt)}</strong><span>${status}${entered?` · ${esc(options[entered]||entered)}`:''}</span>
        ${known&&entered!==answer?`<small>Đáp án · ${esc(options[answer])}</small>`:''}</li>`;
    }).join('')}</ul>`:''}</div>`;
}

export function mountMatchingBoard(board,answers,onPair){
  const left=[...board.querySelectorAll('[data-match-left]')];
  const right=[...board.querySelectorAll('[data-match-right]')];
  const numbers=left.map(tile=>tile.dataset.matchLeft);
  const meanings=new Map(right.map(tile=>[tile.dataset.matchRight,tile]));
  const svg=board.querySelector('svg');
  const status=board.nextElementSibling;
  let current=answers,selected=null;

  function paint(){
    const box=board.getBoundingClientRect();
    svg.replaceChildren();
    for(const tile of right){
      delete tile.dataset.pair;
      tile.removeAttribute('aria-description');
    }
    for(const [index,tile] of left.entries()){
      const link=meanings.get(current[tile.dataset.matchLeft]);
      delete tile.dataset.pair;
      tile.removeAttribute('aria-description');
      if(!link)continue;
      tile.dataset.pair=link.dataset.pair=String(index+1);
      tile.setAttribute('aria-description','Đã ghép với '+link.textContent);
      link.setAttribute('aria-description','Đã ghép với '+tile.textContent);
      const a=tile.getBoundingClientRect(),b=link.getBoundingClientRect();
      const x1=a.right-box.left,x2=b.left-box.left,y1=a.top+a.height/2-box.top,y2=b.top+b.height/2-box.top;
      const line=document.createElementNS('http://www.w3.org/2000/svg','path');
      const x=(x1+x2)/2;
      line.setAttribute('d',`M${x1},${y1} C${x},${y1} ${x},${y2} ${x2},${y2}`);
      svg.append(line);
    }
  }
  function choose(tile){
    const otherSide=selected&&Object.hasOwn(selected.dataset,'matchLeft')!==Object.hasOwn(tile.dataset,'matchLeft');
    selected?.setAttribute('aria-pressed','false');
    if(otherSide){
      const [a,b]=Object.hasOwn(tile.dataset,'matchLeft')?[tile,selected]:[selected,tile];
      const l=a.dataset.matchLeft,r=b.dataset.matchRight;
      const undo=current[l]===r;
      current=connectMatch(current,numbers,l,r);
      selected=null;
      onPair(current);
      paint();
      status.textContent=undo?`Đã bỏ nối: ${a.textContent}`:`Đã nối: ${a.textContent} · ${b.textContent}`;
    }else{
      selected=selected===tile?null:tile;
      selected?.setAttribute('aria-pressed','true');
    }
  }
  board.addEventListener('click',event=>{
    const tile=event.target.closest('.match-tile');
    if(tile&&!tile.disabled)choose(tile);
  });
  paint();
  return paint;
}
