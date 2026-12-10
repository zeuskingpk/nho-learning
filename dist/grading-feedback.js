import {spellingDiff} from './vocabulary-grading.js';

export function assessmentFeedback(a,esc) {
  const partial=a.rating==='hard'&&!a.correct;
  const title=a.outcome==='homophone'?(a.rating==='hard'?'Đúng âm · cần phân biệt từ':'Từ này khác nghĩa'):
    a.outcome==='typo'?'Gần đúng · sửa một ký tự':a.correct?(a.support.length?'✓ Đúng · tiếp tục củng cố':'✓ Chính xác!'):'Cùng ghi nhớ lại nhé';
  const message=a.reason==='homophone'?`Bạn nghe đúng âm, nhưng từ cần là “${esc(a.target)}”. Xem lại nghĩa và cách viết bên dưới.`:
    a.reason==='wrong-meaning'?`Hai từ có cùng âm nhưng khác nghĩa. Với nghĩa đã cho, cần viết “${esc(a.target)}”.`:
    a.outcome==='typo'?'Chỉ lệch một ký tự. Lượt này tính gần đúng và ghi nhận chỗ cần luyện chính tả.':
    a.outcome==='variant'?'Cách viết Anh–Anh/Anh–Mỹ này được chấp nhận.':'';
  const support=a.support.map(s=>({hint:'có gợi ý chữ',replay:'đã nghe lại',slow:'đã nghe chậm'}[s])).join(', ');
  let body=`<h2>${title}</h2>${message?`<p>${message}</p>`:''}${a.correct&&support?`<p class="grade-support">Lượt này ${esc(support)}; hệ thống ghi nhận để tiếp tục củng cố.</p>`:''}`;
  if(!a.correct&&a.input){
    const diff=spellingDiff(a.input,a.target);
    const entered=diff.map(x=>x.kind==='same'?esc(x.input):x.input?`<del>${esc(x.input)}</del>`:'<span class="grade-gap" aria-label="thiếu ký tự">□</span>').join('');
    const expected=diff.map(x=>x.kind==='same'?esc(x.expected):x.expected?`<ins>${esc(x.expected)}</ins>`:'').join('');
    body+=`<div class="grade-comparison"><p><small>Bạn gõ</small><span lang="en">${entered}</span></p><p><small>Cần viết</small><span lang="en">${expected}</span></p><small>Gạch bỏ: chữ cần sửa hoặc bỏ · Gạch dưới: chữ cần thêm hoặc thay.</small></div>`;
  }else if(a.input)body+=`<p>Bạn trả lời: <b lang="en">${esc(a.input)}</b></p>`;
  return {className:partial?'partial':a.correct?'correct':'incorrect',body};
}
