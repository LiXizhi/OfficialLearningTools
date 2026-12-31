// Offline reader. Only the generated Markdown subset is accepted; user text is escaped.
const $=s=>document.querySelector(s);
const data=JSON.parse($('#archive').textContent);
const files=data.files,labels=['','能力雷达','核心维度','课程与作品'];
const paths={folder:'M2 6V4h8l2 3h10v13H2z M2 10h20',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M19 5L5 19',
 file:'M6 2h8l5 5v15H5V2z M14 2v6h5 M8 12h8 M8 16h6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',copy:'M8 8h13v14H8z M16 5V2H3v15h2',save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6'};
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const lookup=key=>files.find(f=>f.id===key||f.name===key);
function resolve(path){
 const parts=page.path.split('/').slice(0,-1);
 for(const name of decodeURIComponent(path).split('/')){
  if(name==='..')parts.pop();else if(name!=='.')parts.push(name);
 }
 return files.find(f=>f.path===parts.join('/'));
}
const metadata=f=>Object.fromEntries(f.md.split('---\n')[1].trim().split(/\n(?=[a-zA-Z][a-zA-Z0-9_-]*: )/).map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
if(data.now){
 data.radar=currentChart(metadata(files[0]).radar);
 data.semesters=Array.from('一二三四五六七八九',g=>['上学期','下学期'].map(t=>'_docs/'+g+'年级/'+t)).flat();
 document.body.classList.add('now');
}
if(data.atlas){
 const {axes,marks}=atlasRatings(files,metadata);
 data.knowledge=readAtlas(files);
 data.marks=marks;
 data.semesters=Array.from('一二三四五六七八九',g=>['上学期','下学期'].map(term=>'_docs/'+g+'年级/'+term)).flat();
 Object.assign(data,atlasCharts(axes,files,marks));
}
// Older shared links select the dimension that owns the observation.
const legacy=new Map();
for(const f of files.filter(f=>f.level===2)){
 for(const e of metadata(f).evidence||[])legacy.set('w'+Number(e.record.slice(1)),f);
}
const chip=(f,t)=>'<a class="link level'+f.level+'" href="#'+f.id+'">'+esc(t||f.name)+'</a>';
const badge=i=>'<span class="pill l'+i+'">第'+['','一','二','三'][i]+'层</span>';
let page,raw=false,toastTimer;
const folded=new Set(data.now?[3]:[]);
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
const expanded=new Set();
const folderPaths=f=>{
 const parts=f.path.split('/');
 return parts.slice(1,-1).map((_,i)=>parts.slice(0,i+2).join('/'));
};
const allFolders=[...new Set([...data.semesters.flatMap(t=>[t.split('/').slice(0,2).join('/'),t]),...files.filter(f=>f.level===3).flatMap(folderPaths)])];
// Start at the current semester so every grade remains visible.
const profile=metadata(files[0]);
const long=!!data.marks;
const unified=!!profile.play;
if(unified){
 labels[2]='综合能力与学科';
 labels[3]='课程、作品与家庭探索';
 document.body.classList.add('unified');
}
if(data.now){labels[2]='当前能力';labels[3]='原始证据';}
const years=Array.from('一二三四五六',n=>n+'年级');
const openChapters=new Set();
const infos=new Map(files.map(f=>[f.id,metadata(f)]));
let selectedYear=-1,compareYear=-1,scope='all';
function compareBox(){
 const alt=compareYear>=0;
 const gaps=alt?profile.radar.filter(a=>!a.history[compareYear]).map(a=>a.axis).join('、'):'';
 const legend=unified?'<span><i class="dot"></i>综合能力</span><span><i class="dot subject"></i>学科应用</span>':'<span><i class="dot"></i>截至六年级</span>';
 return '<div class="pick">对照学年　'+['仅看六年级',...years.slice(0,5)].map((y,j)=>'<button data-compare="'+(j-1)+'" aria-pressed="'+(j-1===compareYear)+'">'+y+'</button>').join('')+'</div>'+
   (alt?data.comparisons[compareYear]:data.radar)+
   '<div class="legend">'+legend+(alt?'<span><i class="dot prior"></i>截至'+years[compareYear]+(gaps?' · '+gaps+' 暂缺':'')+'</span>':'<span><i class="dot hollow"></i>单次亮点</span>')+'<a href="#map">查看六年证据 ↓</a></div>';
}
function strip(){
 const i=profile.radar.findIndex(a=>a.axis===page.name);
 const a=profile.radar[i];
 const links=data.marks.filter(m=>m.axis===i&&m.grade===selectedYear+1);
 const extra=new Set((data.knowledge?.[page.id]?.events||[]).filter(e=>infos.get(e.id).grade===selectedYear+1).map(e=>e.id));
 for(const id of extra)if(!links.some(m=>m.id===id))links.push({id});
 const buttons=a.history.map((v,j)=>'<button data-year="'+j+'" aria-pressed="'+(j===selectedYear)+'"><small>'+years[j]+'</small><b>'+(v?'L'+v:'—')+'</b></button>').join('');
 const open=selectedYear!==-1?'<div class="observations"><b>'+years[selectedYear]+' · 当年观察</b>'+(links.length?links.map(m=>chip(lookup(m.id),(infos.get(m.id).kind==='play'?'家中 · ':'')+lookup(m.id).name.split('-').slice(1).join('-')+(m.level?' · L'+m.level:' · 知识点'))).join(' '):'　还没有可用记录')+'</div>':'';
 return '<div class="yearstrip"><div>'+buttons+'</div><small>截至各学年末的稳定表现 · 点年份查当年证据</small>'+open+'</div>';
}
const current=data.semesters[(profile.grade-1)*2+(profile.term.endsWith('春')?1:0)];
for(const path of allFolders)if(current===path||current.startsWith(path+'/'))expanded.add(path);
function fileRow(f){
 return '<button class="item '+(f===page?'selected':'')+'" data-file="'+f.id+'" title="'+esc(f.path)+'" '+(f===page?'aria-current="page"':'')+'>'+icon('file')+'<span>'+esc(f.name)+'</span><em>.md</em></button>';
}
function folders(prefix,items,q){
 const children=allFolders.filter(path=>path.slice(0,path.lastIndexOf('/'))===prefix);
 const rows=children.map(path=>{
  const list=items.filter(f=>f.path.startsWith(path+'/'));
  if(q&&!list.length&&!path.includes(q))return '';
  const open=q?true:expanded.has(path);
  return '<button class="folder" data-folder="'+esc(path)+'" aria-expanded="'+open+'">'+icon('right')+icon('folder')+'<span>'+esc(path.split('/').at(-1))+'</span><small>'+list.length+'</small></button>'+
  (open?'<div class="nested">'+folders(path,list,q)+'</div>':'');
 }).join('');
 return rows||items.map(fileRow).join('')||'<div class="empty">暂无课程</div>';
}
function tree(){
 const q=$('#filter').value.trim().toLowerCase();
 $('#tree').innerHTML=labels.slice(1).map((label,j)=>{
  const i=j+1,items=files.filter(f=>f.level===i&&(i!==3||scope==='all'||infos.get(f.id).kind===scope)&&(!q||f.md.toLowerCase().includes(q)||f.path.toLowerCase().includes(q)));
  if(!items.length&&!(i===3&&allFolders.some(path=>path.includes(q))))return '';
  const open=!!q||!folded.has(i);
  const choices=[['all','全部记录'],['work','作品 '+profile.works],['play','家庭探索 '+profile.play]];
  if(data.atlas)choices.push(['practice','练习']);
  const filters=long?'<div class="switch">'+choices.map(([k,v])=>'<button data-works="'+(k==='work'?'works':k)+'" aria-pressed="'+(scope===k)+'">'+v+'</button>').join('')+'</div>':'';
  const rows=i===2&&unified?['综合能力','学科应用'].map(group=>{
    const fields=items.filter(f=>profile.radar.some(a=>a.axis===f.name&&a.group===group));
    if(group==='学科应用'&&data.atlas){
     const rows=files.filter(f=>!f.parent&&data.knowledge[f.id]).map(f=>{
       const linked=items.filter(x=>x.parent===f.id);
       if(!items.includes(f)&&!linked.length)return '';
       const open=!!q||openChapters.has(f.id);
       return '<div class="book">'+fileRow(f)+'<button data-book="'+f.id+'" aria-expanded="'+open+'" aria-label="'+f.name+'分册">'+linked.length+' 分册 '+icon('right')+'</button></div>'+
        (open?'<div class="sheet-list">'+linked.map(fileRow).join('')+'</div>':'');
     }).join('');
     return rows?'<div class="kind">'+group+'</div>'+rows:'';
    }
    return fields.length?'<div class="kind">'+group+'</div>'+fields.map(fileRow).join(''):'';
  }).join(''):items.map(fileRow).join('');
  return '<button class="group" data-layer="'+i+'" aria-expanded="'+open+'">'+icon('right')+badge(i)+label+'<small>'+(data.atlas&&i===2&&!q?'10 主篇':items.length)+'</small></button>'+
   '<div class="files" '+(open?'':'hidden')+'>'+(i===3?filters+folders('_docs',items,q):rows)+'</div>';
 }).join('')||'<p>没有匹配的文件</p>';
}
function inline(line){
 return line.split(/(\[\[.*?\]\]|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/).map((t,i)=>{
   if(i%2===0)return esc(t);
   if(t.startsWith('**'))return '<strong>'+esc(t.slice(2,-2))+'</strong>';
   if(t.startsWith('[['))return chip(lookup(t.slice(2,-2)));
   const parts=t.slice(1,-1).split('](');
   return chip(resolve(parts[1]),parts[0]);
 }).join('');
}
function chart(net){
 if(data.now)return '<div class="figure" id="compare">'+data.radar+'<div class="legend">当前阶段 · 点击任一维度查看评语和原始证据</div></div>';
 if(long)return net?'<div class="figure net">'+data.network+'<div class="legend">各学年每项选一次最高表现 · 点击查看原始记录 · 横线表示无评级</div></div>':'<div class="figure" id="compare">'+compareBox()+'</div>';
 const caption=net?'<span>实线 · 判定依据</span><span>虚线 · 旁证</span><span class="next">点击名称打开文件</span>':'<span><i class="dot"></i>稳定表现</span><span><i class="dot hollow"></i>单次亮点</span><a class="next" href="#map">查看信源拓扑 ↓</a>';
 return '<div class="figure '+(net?'net':'')+'">'+(net?data.network:data.radar)+'<div class="legend">'+caption+'</div></div>';
}
function renderMd(knowledge){
 const md=knowledge?page.md.split('\n## 完整条目清单\n')[0].replace(/## 知识图谱\n[\s\S]*?\n(?=> )/,'## 知识图谱\n\n'):page.md;
 const blocks=md.split('\n---\n').slice(1).join('\n---\n').trim().split('\n\n');
 return blocks.map((s,i)=>{
  if(data.now&&page.level===2&&i===1)return '<div class="stage-now">'+inline(s)+'</div>';
  if(data.now&&page.level===2&&i>=2&&i<=4)return '<div class="priority p'+i+'">'+inline(s)+'</div>';
  if(i===1&&long&&page.level===2&&!page.parent)return '<p class="intro">'+inline(s)+'</p>'+strip();
  if(knowledge&&s==='## 知识图谱')return knowledge.body;
  if(s.startsWith('# '))return '<h1>'+esc(s.slice(2))+'</h1>';
  if(s.startsWith('### '))return '<h3>'+inline(s.slice(4))+'</h3>';
  if(s.startsWith('## '))return '<h2>'+inline(s.slice(3))+'</h2>';
  if(s.startsWith('!['))return chart(s.includes('network.svg'));
  if(s.startsWith('> '))return '<blockquote>'+inline(s.slice(2))+'</blockquote>';
  if(s.startsWith('- '))return '<ul>'+s.split('\n').map(v=>'<li>'+inline(v.slice(2))+'</li>').join('')+'</ul>';
  if(s.startsWith('|')){
   const rows=s.split('\n').filter((_,j)=>j!==1);
   return '<div class="scroller"><table>'+rows.map((row,j)=>{
     const tag=j?'td':'th',values=row.slice(1,-1).split('|').map(v=>v.trim());
     return '<tr>'+values.map(v=>'<'+tag+'>'+inline(v)+'</'+tag+'>').join('')+'</tr>';
   }).join('')+'</table></div>';
  }
  return '<p class="'+(i===1?'intro':s.startsWith('课程来自')?'fine':'')+'">'+inline(s)+'</p>';
 }).join('');
}
let rawTarget='',savedPreview=null;
function sourceView(){
 const md=page.md;
 if(!data.atlas||!data.knowledge[page.id])return '<pre>'+esc(md)+'</pre>';
 const index=rawTarget?md.indexOf('\n'+rawTarget+'\n'):-1;
 const locationButtons=page.parent?['文件开头','完整条目清单','逐项依据']:['文件开头','分册索引'];
 const choices=savedPreview?.targets||[];
 const sourceTabs=savedPreview?.origin&&!lookup(savedPreview.origin).parent&&choices.length?
  '<div class="md-docs"><button data-rawfile="'+savedPreview.origin+'">主篇</button>'+choices.map(t=>'<button data-rawfile="'+t.file+'" aria-pressed="'+(t.file===page.id)+'">'+esc(infos.get(t.file).title)+'</button>').join('')+'</div>':'';
 const tools='<div class="md-jumps">'+locationButtons.map((t,i)=>'<button data-mdjump="'+i+'">'+t+'</button>').join('')+
   (index>=0?'<button data-mdjump="3">当前定位</button>':'')+'</div>';
 const markers=page.parent?[['## 完整条目清单',1],['## 逐项依据',2]]:[['## 分册索引',1]];
 if(index>=0)markers.unshift([rawTarget,3]);
 const content=md.split('\n').map(line=>{
   const hit=markers.find(([target])=>line===target);
   return hit?'<span class="md-pos" id="md-pos-'+hit[1]+'">'+esc(line)+'</span>':esc(line);
 }).join('\n');
 return '<div class="md-nav">'+sourceTabs+tools+'</div><pre>'+content+'</pre>';
}
function show(){
 $('#crumb').innerHTML='<span>'+esc(page.path.split('/').slice(0,-1).join(' / '))+'　/</span><b>'+esc(page.name)+'.md</b>';
 document.title=page.name+' · '+(profile.learner||'云朵17')+' 的第二大脑';
 $('#preview').classList.toggle('active',!raw);$('#source').classList.toggle('active',raw);
 const index=files.indexOf(page);
 const trail='<div class="trail">'+(index?'<a href="#'+files[index-1].id+'">← '+esc(files[index-1].name)+'</a>':'<span></span>')+(index+1<files.length?'<a href="#'+files[index+1].id+'">'+esc(files[index+1].name)+' →</a>':'<a href="#radar">回到能力雷达 ↑</a>')+'</div>';
 const topNote=data.now?'六年级下学期 · 模拟档案':long?'六年模拟档案':'模拟档案 · 2026 秋';
 const graph=data.knowledge?.[page.id];
 const knowledge=!raw&&graph?knowledgeView(graph):null;
 $('#sheet').innerHTML='<div class="view"><span>'+badge(page.level)+labels[page.level]+'</span><span>'+(page.id==='radar'?'点击雷达各轴进入第二层':topNote)+'</span></div>'+(raw?sourceView():page.parent?'<h1>'+esc(infos.get(page.id).title)+'</h1>'+knowledge.body:renderMd(knowledge))+trail;
 if(data.now&&page.level===2&&!raw){
   const heads=[...document.querySelectorAll('#sheet h2')];
   const nav=document.createElement('details');
   nav.className='review-guide';
   nav.innerHTML='<summary>评语目录 · '+heads.length+' 节</summary>'+heads.map((h,i)=>'<button data-heading="'+i+'">'+esc(h.textContent)+'</button>').join('');
   nav.onclick=e=>{if(e.target.dataset.heading){nav.open=false;heads[+e.target.dataset.heading].scrollIntoView({block:'start'})}};
   heads[0].before(nav);
 }
 if(knowledge)knowledge.mount($('.knowledge'),savedPreview);
 const net=$('.net');
 if(net&&!long){
  const paths=net.querySelectorAll('[data-edge]'),nodes=net.querySelectorAll('[data-jump]');
  function focus(id){
   const selected=new Set([id]);
   for(const p of paths){
    const pair=p.dataset.edge.split('|'),hit=pair.includes(id);
    p.classList.toggle('hit',hit);
    p.classList.toggle('dim',!!id&&!hit);
    if(hit)for(const n of pair)selected.add(n);
   }
   for(const n of nodes)n.classList.toggle('dim',!!id&&!selected.has(n.dataset.jump));
  }
  for(const n of nodes){
    n.onmouseenter=n.onfocus=()=>focus(n.dataset.jump);
    n.onmouseleave=n.onblur=()=>focus('');
  }
 }
 if(net&&location.hash==='#map')net.scrollIntoView({block:'center'});
 else if(raw&&$('#md-pos-3'))$('#md-pos-3').scrollIntoView({block:'start'});
 else window.scrollTo(0,0);
}
const drawer=open=>{document.body.classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open))};
let pos=0,latest=0;
if(data.now)history.scrollRestoration='manual';
history.replaceState({pos},'');
function read(){
 rawTarget='';savedPreview=null;
 const [id,arg]=location.hash.slice(1).split('/');
 page=lookup(id)||legacy.get(id)||(id==='map'&&arg?files.filter(f=>f.level===2)[Number(arg)]:null)||files[0];
 if(page.parent){openChapters.clear();openChapters.add(page.parent)}
 else if(data.atlas&&data.knowledge[page.id])openChapters.clear();
 if(page.level===3)for(const path of folderPaths(page))expanded.add(path);
 selectedYear=-1;
 if(page.level===3&&infos.get(page.id).kind!==scope)scope='all';
 folded.delete(page.level);drawer(false);$('#filter').value='';tree();
 const selected=$('.selected');if(selected)selected.scrollIntoView({block:'nearest'});
 $('#back').disabled=pos===0;$('#forward').disabled=pos>=latest;
 show();
}
function go(id){
 const f=lookup(id);
 const hash='#'+(f?.id||id);
 if(hash===location.hash){if(id==='map')raw=false;read();return}
 if(id==='map'||id.includes('/'))raw=false;
 if(data.now)history.replaceState({pos,y:window.scrollY,raw},'');
 latest=++pos;
 history.pushState({pos},'',hash);
 read();
}
window.onpopstate=e=>{
 if(data.now)raw=!!e.state?.raw;
 if(Number.isInteger(e.state?.pos))pos=e.state.pos;
 else{latest=++pos;history.replaceState({pos},'')}
 read();
 if(data.now&&Number.isFinite(e.state?.y))window.scrollTo(0,e.state.y);
};
$('#back').onclick=()=>history.back();$('#forward').onclick=()=>history.forward();
document.addEventListener('click',e=>{
 const sourceFile=e.target.closest('[data-rawfile]')?.dataset.rawfile;
 if(sourceFile){selectSource(sourceFile);return}
 const jump=e.target.closest('[data-mdjump]');
 if(jump){
  const i=jump.dataset.mdjump;
  if(i==='0')window.scrollTo(0,0);else ($('#md-pos-'+i)||$('#md-pos-3'))?.scrollIntoView({block:'start'});
  return;
 }
 const book=e.target.closest('[data-book]')?.dataset.book;
 if(book){const open=openChapters.has(book);openChapters.clear();if(!open)openChapters.add(book);tree();return}
 const action=e.target.closest('[data-year],[data-compare],[data-works]');
 if(action){
   if(action.hasAttribute('data-year')){
     selectedYear=selectedYear===+action.dataset.year?-1:+action.dataset.year;
     $('.yearstrip').outerHTML=strip();
   }else if(action.hasAttribute('data-compare')){
     compareYear=+action.dataset.compare;$('#compare').innerHTML=compareBox();
   }else{scope=action.dataset.works==='works'?'work':action.dataset.works;tree()}
   return;
 }
 const t=e.target.closest('[data-file],[data-folder],[data-layer],[data-jump],a[href^="#"]');
 if(!t)return;
 if(t.dataset.folder){
  const folder=t.dataset.folder;
  if($('#filter').value){$('#filter').value='';for(const path of allFolders)if(folder.startsWith(path))expanded.add(path)}
  else if(expanded.has(folder))expanded.delete(folder);else expanded.add(folder);
  tree();return;
 }
 if(t.dataset.layer){const n=+t.dataset.layer;$('#filter').value='';folded.has(n)?folded.delete(n):folded.add(n);tree();return}
 e.preventDefault();go(t.dataset.file||t.dataset.jump||t.hash.slice(1));
});
$('#filter').oninput=tree;
$('#menu').onclick=()=>drawer(true);$('#shade').onclick=$('#dismiss').onclick=()=>drawer(false);
function selectSource(id){
 page=lookup(id);
 rawTarget=savedPreview?.targets?.find(t=>t.file===id)?.target||savedPreview?.fallback||'';
 if(page.parent){openChapters.clear();openChapters.add(page.parent)}
 tree();$('.selected')?.scrollIntoView({block:'nearest'});show();
}
$('#source').onclick=()=>{
 if(raw)return;
 savedPreview=$('.knowledge')?.snapshot?.();
 raw=true;
 selectSource(savedPreview?.targets?.[0]?.file||page.id);
};
$('#preview').onclick=()=>{
 if(!raw)return;
 raw=false;
 if(savedPreview?.origin){
   page=lookup(savedPreview.origin);
   if(!page.parent)openChapters.clear();
   tree();$('.selected')?.scrollIntoView({block:'nearest'});
 }
 show();
 if(savedPreview)window.scrollTo(0,savedPreview.scroll);
 savedPreview=null;
};
$('#save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([page.md],{type:'text/markdown;charset=utf-8'}));a.download=page.name+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(page.md);$('#snack').textContent='已复制 Markdown'}
 catch{raw=true;show();const range=document.createRange();range.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(range);$('#snack').textContent='已选中源码，请按 Ctrl+C'}
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#snack').textContent='',2500);
};
document.onkeydown=e=>{
 if(e.key==='Escape'){drawer(false);$('#filter').blur()}
 if(e.target===$('#filter')){if(e.key==='Enter')$('.item')?.click();return}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();drawer(matchMedia('(max-width:800px)').matches);$('#filter').focus()}
 if(['Enter',' '].includes(e.key)&&e.target.matches('g[data-jump]')){e.preventDefault();go(e.target.dataset.jump)}
};
read();
