const PAGE_SIZE=24;
export function cardPage(cards,page=0){
  const total=cards.length;
  const pages=Math.max(1,Math.ceil(total/PAGE_SIZE));
  const index=Math.min(pages-1,Math.max(0,Number.isInteger(page)?page:0));
  const start=index*PAGE_SIZE,end=Math.min(total,start+PAGE_SIZE);
  return {items:cards.slice(start,end),total,pages,index,first:total?start+1:0,last:end};
}

export function cardPageControls(page){
  if(page.pages<2)return '';
  return `<div class="card-pagination" aria-label="Trang danh sách thẻ">
    <button type="button" data-card-page="${page.index-1}" ${page.index?'':'disabled'}>← Trước</button>
    <span aria-live="polite">${page.first}–${page.last} / ${page.total} thẻ</span>
    <button type="button" data-card-page="${page.index+1}" ${page.index+1<page.pages?'':'disabled'}>Sau →</button>
  </div>`;
}
