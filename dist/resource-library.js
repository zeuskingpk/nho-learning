const labels={guide:'Hướng dẫn',pdf:'PDF',quizlet:'Quizlet',audio:'Audio gốc',folder:'Thư mục'};

export function createResourceLibrary({read,missing,top,esc,tabs}){
  function card(row,caption=row.title){
    return `<li><a href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">${esc(caption)} ↗</a>
      <small>${labels[row.kind]}${row.pages?' · '+row.pages+' trang':''}</small></li>`;
  }
  return function library(){
    const title=top('Thư viện tài liệu','TOEIC 650+ · Mở học liệu tại nguồn.');
    const catalog=read('toeic-library.json').data;
    if(!catalog)return title+tabs('library')+missing('toeic-library.json');
    const {guide,vocabulary,homework,extras}=catalog;
    return title+tabs('library')+`<section class="panel toeic-library">
      <h2>Hướng dẫn khóa học</h2><p><a class="english-start" href="#comprehension/listen">Luyện nghe TOEIC →</a> · <a href="#exercises">Bài tập Tiếng Anh →</a></p><ul>${card(guide)}</ul>
    </section><section class="panel toeic-library">
      <h2>Bài kiểm tra từ vựng</h2>
      <div class="toeic-library-grid">${vocabulary.map(unit=>`<article class="deck">
        <h3>Test Vocab ${unit.number}</h3><ul>${unit.items.map(row=>card(row,row.kind==='pdf'?'Mở đề gốc':'Mở bộ thẻ')).join('')}</ul>
      </article>`).join('')}</div>
    </section><section class="panel toeic-library">
      <h2>Bài nghe và bài tập về nhà</h2><p><a href="#exercise-import">Nhập bài tập từ tệp của bạn →</a></p>
      <div class="toeic-library-grid">${homework.map(unit=>`<details class="deck">
        <summary><strong>Buổi ${unit.number}</strong> <small>${unit.audio.length} tệp nghe</small></summary>
        <ul>${unit.documents.map(row=>card(row,row.title.includes('Script')?'Đáp án và transcript':row.kind==='folder'?'Mở thư mục gốc':'Đề bài')).join('')}</ul>
        <h4>Audio gốc theo số tệp</h4><ul>${unit.audio.map(row=>card(row)).join('')}</ul>
      </details>`).join('')}</div>
    </section>${extras.length?`<section class="panel toeic-library"><h2>Bộ thẻ bổ sung</h2><ul>${extras.map(row=>card(row)).join('')}</ul></section>`:''}`;
  };
}
