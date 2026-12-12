import {grammarComparison} from './unit-work-model.js';

function highlight(text,matches,tag,esc){
  let end=0,output='';
  for(const match of matches){
    const start=match.index;
    output+=esc(text.slice(end,start))+`<${tag}>${esc(match[0])}</${tag}>`;
    end=start+match[0].length;
  }
  return output+esc(text.slice(end));
}
export function grammarFeedback({item,correct,answer,submitted},unit,esc,{showPrompt=true,compareWords=true}={}){
  const {section,reason}=item.feedback;
  const topic=unit.grammar.expandedTheory.sections[section];
  const comparison=compareWords&&correct===false&&submitted?grammarComparison(submitted,item.answers||[answer]):null;
  const heading=correct===null?'Đối chiếu':correct?'✓ Đúng':'✕ Cần sửa';
  return `<article class="roadmap-feedback grammar-feedback ${correct===null?'':correct?'correct':'incorrect'}">
    <h3>${heading} · Câu ${item.sourceNumber}</h3>${showPrompt?`<p>${esc(item.prompt)}</p>`:''}
    <dl><dt>Bạn trả lời</dt><dd class="unit-written" lang="${submitted?'en':'vi'}">${comparison?highlight(submitted,comparison.removed,'del',esc):esc(submitted||'Chưa trả lời')}</dd>
    <dt>${correct===null?'Bài mẫu':comparison?'Đáp án gần nhất':'Đáp án'}</dt><dd lang="en">${comparison?highlight(comparison.answer,comparison.added,'ins',esc):esc(answer)}</dd></dl>
    ${comparison?.changes?'<p class="sub">Gạch bỏ phần cần sửa hoặc bỏ. Gạch dưới phần cần thêm hoặc thay.</p>':''}
    ${comparison&&!comparison.changes?'<p class="sub">Kiểm tra chữ hoa, dấu câu và khoảng trắng theo đáp án.</p>':''}
    <p><strong>${correct===null?'Điểm cần tự soát':'Vì sao'}</strong> · ${esc(reason)}</p>
    <a href="#roadmap/grammar-path/${unit.id}/theory-${section+1}">Xem lý thuyết · ${esc(topic.title)} →</a></article>`;
}
