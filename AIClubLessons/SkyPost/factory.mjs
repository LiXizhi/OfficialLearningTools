// Runs unchanged in Node validation and in the offline prompt editor.
export function checkCourse(c){
 const errors=[];
 const skillNames=['创造力','自主学习','解决问题','沟通表达','社交协作','AI 驾驭'];
 const isText=s=>typeof s==='string'&&s.trim().length>0;
 const idOk=n=>Number.isInteger(n)&&n>=1&&n<=12;
 if(!c||!Array.isArray(c.sessions)||!Array.isArray(c.pairs))return ['缺少 sessions 或 pairs 数组'];
 if(!isText(c.id)||!isText(c.schema)||!Array.isArray(c.grades)||!c.grades.length||c.grades.some(g=>!Number.isInteger(g)||g<1||g>9)||typeof c.synthetic!=='boolean')errors.push('核对课程代号、版本、年段和模拟标记');
 if(c.minutes!==45||c.sessions.length!==16)errors.push('本模板要求每周 45 分钟，共 16 周');
 const pool=new Map(),tags=new Set(),used=new Set();
 for(const [i,x] of c.sessions.entries()){
   const id='E'+String(i+1).padStart(2,'0');
   if(!x||x.id!==id||x.w!==i+1){errors.push(id+' 周序或编号缺失');continue}
   if(![x.hook,x.play,x.variant,x.title,x.anchor,x.mode].every(isText)||!['提问力','判断力','创造力','学习力'].includes(x.force))errors.push(id+' 缺少玩法、变式、知识或四力');
   if(!idOk(x.tag)||!idOk(x.aux)||x.tag===x.aux)errors.push(id+' 核对主辅指标');
   if(!Array.isArray(x.checks)||x.checks.length!==2||!x.checks.every(isText)||x.checks[0]===x.checks[1])errors.push(id+' 需要两个不同的观察条件');
   if(x.reference===true){
     if(!skillNames.includes(x.skill))errors.push(id+' 核对能力名称');
     pool.set(id,x);tags.add(x.tag);
   }else if(x.reference!==false||x.skill!==null)errors.push(id+' 自由活动应为 false 和 null');
 }
 if(tags.size!==12||pool.size!==12)errors.push('需要 12 个不同的主指标和 12 次指定机会');
 if(c.pairs.length!==6)errors.push('请准备六对任务');
 for(const name of skillNames){
   const p=c.pairs.find(x=>x?.skill===name);
   if(!Array.isArray(p?.tasks)||p.tasks.length!==2){errors.push(name+' 需要两次观察');continue}
   for(const id of p.tasks){
     if(pool.get(id)?.skill!==name||used.has(id))errors.push(name+' 任务不匹配或重复 '+id);
     used.add(id);
   }
   const [a,b]=p.tasks.map(id=>pool.get(id));
   if(a&&b&&(a.mode!==b.mode||a.title===b.title))errors.push(name+' 需两种情境，帮助条件一致');
 }
 return errors;
}
export function editor(prompt,extraCheck=null){
 const base=prompt.split('## 任务输入')[0];
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI 社团课 · 课程提示词编辑器</title>
 <style>*{box-sizing:border-box}body{margin:0;font:16px/1.7 "Microsoft YaHei",sans-serif;background:#edf3f8;color:#143450}main{max-width:980px;margin:auto;padding:36px 18px}section{background:white;padding:24px;border-radius:16px;margin:16px 0}h1,h2,p{margin:0 0 10px}small{color:#375d79}h2{font-size:19px}textarea{font:14px/1.7 Consolas,"Microsoft YaHei",sans-serif;width:100%;border:1px solid #adbfcd;border-radius:8px;padding:12px}button{cursor:pointer;background:#145692;color:white;border:none;font:inherit;font-weight:bold;padding:8px 14px;border-radius:8px;margin:6px 6px 6px 0}button+button{background:#087663}pre{white-space:pre-wrap;max-height:320px;overflow:auto;font:14px/1.7 "Microsoft YaHei",sans-serif;padding:16px;background:#f6f9fb}output{display:block;color:#006958;white-space:pre-wrap}</style>
 <main><small>PARACRAFT　 /　OFFICIAL AI 社团课　 ·　离线教研工具</small><h1>从一个玩法开始设计一学期</h1>
 <p>每行一门课。保留四个字段，用竖线分隔。可删掉示例、批量替换。所有处理都在本机完成。</p>
 <section><h2>01　课程主题、世界、核心难题、个人作品</h2>
 <textarea rows="6" id="topics" aria-label="课程主题">云上邮局 | 浮岛 | 断航和停电后如何投递 | 可接班的邮局
潮汐剧场 | 海岸剧院 | 观众改变潮位后剧情怎样接续 | 两种结局的互动短剧
月面温室 | 月球基地 | 如何分配有限的光照和水 | 可应对供水中断的种植装置</textarea>
 <label>目标年级　<input type="number" min="1" max="9" value="5" id="lo"> 至 <input type="number" min="1" max="9" value="6" id="hi"></label>
 <p><button id="copy">复制生成提示词</button><button id="save">下载 Markdown</button></p><output id="status"></output>
 <details><summary>查看本批次提示词</summary><pre id="result"></pre></details></section>
 <section><h2>02　检查 AI 返回的 Course.json</h2>
 <p>把提示词交给 AIChat，逐门粘贴返回的 JSON。这里只检查结构和配对，玩法是否合理、证据是否真正可见仍需试课。</p>
 <textarea rows="5" id="data" placeholder="在这里粘贴单门课程 JSON，不含代码围栏" aria-label="课程清单"></textarea><button id="check">检查课程结构</button><output id="errors"></output></section></main>
 <script>
 const checkCourse=${checkCourse.toString()};
 const extraCheck=${extraCheck?extraCheck.toString():'null'};
 const base=${JSON.stringify(base).replaceAll('<','\\u003c')};
 const get=id=>document.getElementById(id);
 function refresh(){
   const rows=get('topics').value.trim().split(/\\n/).filter(x=>x.trim()).map(x=>x.split(/[|｜]/).map(v=>v.trim()));
   const l=+get('lo').value,h=+get('hi').value;
   const valid=Number.isInteger(l)&&Number.isInteger(h)&&l>=1&&l<=h&&h<=9&&rows.length&&rows.every(t=>t.length===4&&t.every(Boolean));
   get('save').disabled=get('copy').disabled=!valid;
   get('status').textContent=valid?'共 '+rows.length+' 门课 · 每门 16 周。复制后粘贴至 AIChat。':'请核对年级范围及每行的四项内容。';
   get('result').textContent=valid?base+'## 任务输入\\n\\n'+JSON.stringify({phase:'design',briefs:rows.map(([title,world,dilemma,artifact],i)=>({id:'draft-'+(i+1)+'-'+title,title,grades:Array.from({length:h-l+1},(_,j)=>l+j),world,dilemma,artifact,synthetic:false}))},null,2):'';
 }
 for(const id of ['topics','lo','hi'])get(id).oninput=refresh;
 refresh();
 get('copy').onclick=async()=>{try{await navigator.clipboard.writeText(get('result').textContent);get('status').textContent='提示词已复制。'}catch{document.querySelector('details').open=true;const range=document.createRange();range.selectNodeContents(get('result'));getSelection().removeAllRanges();getSelection().addRange(range);get('status').textContent='已选中提示词，请用 Ctrl+C 复制。'}};
 get('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([get('result').textContent],{type:'text/markdown'}));a.download='AIClub-Prompt.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 get('check').onclick=()=>{try{const course=JSON.parse(get('data').value);const errors=checkCourse(course);if(!errors.length&&extraCheck)errors.push(...extraCheck(course));get('errors').textContent=errors.join('\\n')||'结构通过。下一步请核对实际挑战、同伴归属和采集条件。'}catch{get('errors').textContent='请粘贴完整的单门课程 JSON。'}};
 </script></html>`;
}
