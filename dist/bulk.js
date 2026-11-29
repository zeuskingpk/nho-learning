// Pure parser: supports spreadsheet TSV and RFC-style quoted CSV fields.
export function parseBulk(text, {format='auto',header=false,skipDuplicates=true,existing=[]}={}) {
  if(text.length>2000000)throw Error('Nội dung vượt giới hạn 2 MB. Hãy chia thành nhiều lần nhập.');
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  if(!text.trim())return {rows:[],cards:[],errors:0,duplicates:0};
  const first=text.split('\n').find(l=>l.trim())||'';
  const delimiter=format==='auto'?(first.includes('\t')?'\t':first.includes('|')?'|':','):({tsv:'\t',csv:',',pipe:'|',semicolon:';'}[format]);
  if(!delimiter)throw Error('Định dạng không hợp lệ.');
  let records=[],fields=[],field='',quoted=false,closed=false,line=1,start=1;
  const pushField=()=>{fields.push(field.trim());field='';closed=false};
  const pushRow=()=>{pushField();if(fields.some(Boolean))records.push({line:start,fields});fields=[];start=line+1};
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else{field+=c;if(c==='\n')line++}continue}
    if(c===delimiter){pushField();continue}
    if(c==='\n'){pushRow();line++;continue}
    if(closed){if(c===' '||c==='\t')continue;throw Error(`Dòng ${line}: có ký tự sau dấu ngoặc kép đóng.`)}
    if(c==='"'&&!field){quoted=true;continue}
    field+=c;
  }
  if(quoted)throw Error(`Dòng ${start}: thiếu dấu ngoặc kép đóng.`);
  pushRow();if(header)records.shift();
  if(records.length>1000)throw Error('Mỗi lần nhập tối đa 1.000 thẻ. Hãy chia nhỏ danh sách.');
  const key=c=>JSON.stringify([c.front.normalize('NFC').trim(),c.back.normalize('NFC').trim()]);
  const seen=new Set(existing.map(key));let errors=0,duplicates=0;const cards=[];
  const rows=records.map(({line,fields})=>{
    const [front='',back='',note='',tags='']=fields,card={front,back,note,tags};
    let error=fields.length<2?'Thiếu cột đáp án.':fields.length>4?'Quá 4 cột. Kiểm tra dấu phân cách.':!front?'Thiếu câu hỏi.':!back?'Thiếu đáp án.':front.length>10000||back.length>10000||note.length>10000?'Câu hỏi, đáp án hoặc ghi chú vượt 10.000 ký tự.':tags.length>300?'Nhãn vượt 300 ký tự.':'';
    if(error){errors++;return {line,...card,status:'error',message:error}}
    const duplicate=seen.has(key(card));seen.add(key(card));if(duplicate)duplicates++;
    if(!duplicate||!skipDuplicates)cards.push(card);
    return {line,...card,status:duplicate&&skipDuplicates?'skip':'add',message:duplicate?(skipDuplicates?'Bỏ qua: trùng câu hỏi và đáp án.':'Thêm (thẻ trùng).'):'Sẵn sàng thêm'};
  });
  return {rows,cards,errors,duplicates};
}
