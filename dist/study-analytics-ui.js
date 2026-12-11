import {analyticsPeriods,studyAnalytics} from './study-analytics.js';

const dateLabel=day=>`${Number(day.slice(8))}/${Number(day.slice(5,7))}`;
const displayed=value=>value===null?'—':`${value}%`;

function activityChart(calendar){
  const width=calendar.length===7?1:7;
  const chunks=[];
  for(let i=0;i<calendar.length;i+=width){
    const dates=calendar.slice(i,i+width);
    chunks.push({label:dates.length===1?dateLabel(dates[0].day):`${dateLabel(dates[0].day)}–${dateLabel(dates.at(-1).day)}`,
      count:dates.reduce((sum,date)=>sum+date.total,0)});
  }
  const max=Math.max(1,...chunks.map(chunk=>chunk.count));
  return `<figure class="study-chart">
    <figcaption>Lượt học ${width===1?'mỗi ngày':'theo nhóm 7 ngày'}</figcaption>
    <ol>${chunks.map(chunk=>`<li><span>${chunk.label}</span>
      <span aria-hidden="true" class="study-chart-track"><i style="width:${100*chunk.count/max}%"></i></span>
      <strong aria-label="${chunk.count} lượt">${chunk.count}</strong></li>`).join('')}</ol>
  </figure>`;
}

function activity(analytics){
  const {summary,calendar}=analytics;
  const metrics=[
    [summary.days,`Ngày học / ${analytics.days} ngày`],
    [summary.reviews,'Lượt trả lời thẻ'],
    [summary.lessons,'Lượt luyện kỹ năng'],
    [summary.exercises,'Bài tập đã nộp'],
  ];
  const activeDays=calendar.filter(day=>day.total>0).reverse();
  return `<section class="panel study-analytics-panel">
    <h2>Nhịp học</h2>
    <dl class="study-analytics-metrics">${metrics.map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <p class="sub">Bạn đã trả lời ${summary.knownCards} thẻ khác nhau còn trong các bộ thẻ. Lượt xem thẻ và câu bỏ qua được loại khỏi thống kê.</p>
    ${activeDays.length?activityChart(calendar)+`<details>
      <summary>Chi tiết theo ngày</summary>
      <table class="study-days"><thead><tr><th scope="col">Ngày</th><th scope="col">Thẻ</th><th scope="col">Kỹ năng</th><th scope="col">Bài tập</th></tr></thead>
      <tbody>${activeDays.map(day=>`<tr><th scope="row"><time datetime="${day.day}">${dateLabel(day.day)}</time></th>
        <td>${day.reviews}</td><td>${day.lessons}</td><td>${day.exercises}</td></tr>`).join('')}</tbody></table></details>`:
      '<p>Chưa có hoạt động học trong khoảng này.</p>'}
  </section>`;
}

function retention({automatic,percent,total,correct,buckets}){
  return `<section class="panel study-analytics-panel">
    <h2>Ghi nhớ lâu dài</h2>
    <p><strong class="study-big">${displayed(percent)}</strong> ${total?`${correct}/${total} lượt nhớ sau ít nhất 7 ngày`:'Chưa có lượt ôn cách nhau ít nhất 7 ngày'}</p>
    <div class="study-retention">${buckets.map(bucket=>`<div><h3>${bucket.label}</h3><strong>${displayed(bucket.percent)}</strong>
      <small>${bucket.total?`${bucket.correct}/${bucket.total} lượt nhớ`:'Chưa có lượt ôn đủ cách'}</small></div>`).join('')}</div>
    <details><summary>Cách tính ghi nhớ</summary>
      <p>Khoảng cách tính từ lần gần nhất bạn xem hoặc trả lời cùng thẻ. Mỗi lượt quay lại sau ít nhất 7 ngày được tính theo kết quả của lượt đó.</p>
      ${total?`<p>${automatic} lượt có đáp án được chấm · ${total-automatic} lượt tự đánh giá hoặc dùng kết quả ôn cũ.</p>`:''}
    </details>
  </section>`;
}

function mastery(skills){
  return `<section class="panel study-analytics-panel">
    <h2>Thuần thục theo kỹ năng tiếng Anh</h2>
    <div class="study-skill-grid">${skills.map(skill=>`<article>
      <h3>${skill.href?`<a href="${skill.href}">${skill.label} <span aria-hidden="true">→</span></a>`:skill.label}</h3>
      <strong>${displayed(skill.percent)}</strong>
      ${skill.total?`<meter min="0" max="100" value="${skill.percent}" aria-label="${skill.label}"></meter>`:''}
      <p class="sub">${skill.total?`${skill.correct}/${skill.total} ${skill.rubric?'tiêu chí đã đánh dấu':'câu đúng'}`:
        skill.rubric?'Chưa có lượt tự soát':'Chưa có kết quả'}</p>
    </article>`).join('')}</div>
    <details><summary>Cách tính theo kỹ năng</summary>
      <p>Với từ vựng, ngữ pháp, nghe hiểu và đọc hiểu, Nhớ lấy kết quả gần nhất của mỗi thẻ, câu ngữ pháp hoặc bài trong khoảng đã chọn.
      Với viết và nói, Nhớ dùng lần tự soát gần nhất có đánh dấu tiêu chí của mỗi bài.</p>
    </details>
  </section>`;
}

export function renderStudyAnalytics(state,period){
  const analytics=studyAnalytics(state,Number(period));
  return `<div class="study-analytics">
    <div class="study-period" role="group" aria-label="Khoảng thời gian thống kê">${analyticsPeriods.map(days=>
      `<a href="${days===30?'#stats':'#stats/'+days}" ${analytics.days===days?'aria-current="true"':''}>${days} ngày</a>`).join('')}</div>
    ${activity(analytics)}${retention(analytics.retention)}${mastery(analytics.skills)}
  </div>`;
}
