// A chapter is a second-layer Markdown file. Its preview uses the same
// entries, histories and status calculation as the compact Markdown tables.
function knowledgeView(g){
 const {nodes,events,paths,chapters,types,states,signs,subject}=g;
 const find=new Map(nodes.map(n=>[n.key,n]));
 const book=chapters.find(c=>c.id===page.id);
 const initial=book?nodes.filter(n=>n.domain===book.domain):nodes;
 const buckets=types.map(t=>[t,initial.filter(n=>n.kind===t)]).filter(([,set])=>set.length);
 const bins=set=>states.map((_,i)=>set.filter(n=>n.status===i).length);
 const count=v=>v.toLocaleString('en-US');
 const dot='<i aria-hidden="true"></i>';
 const pill=(n,detail=false)=>'<button class="kn-node s'+n.status+'" data-point="'+n.key+'" title="'+states[n.status]+' · '+esc(n.label)+'">'+dot+esc(n.label)+(detail?' <small>'+states[n.status]+'</small>':'')+'</button>';
 const total=buckets.map(([type,list])=>'<div class="kn-count"><button data-type="'+type+'" data-status="-1">'+type+' <b>'+count(list.length)+'</b></button>'+bins(list).map((m,i)=>'<button class="s'+i+'" data-type="'+type+'" data-status="'+i+'">'+dot+states[i]+' <b>'+count(m)+'</b></button>').join('')+'</div>').join('');
 const brief=book?'':'<div class="kn-map">'+paths.map(([name,...keys])=>'<div class="kn-path"><b>'+name+'</b>'+keys.map(k=>pill(find.get(k))).join('<span>→</span>')+'</div>').join('')+'</div>'+
  '<div class="atlas-next"><b>下次一起玩</b>　'+esc(g.next)+'</div>';
 const body='<section class="knowledge atlas">'+(book?'<p class="intro">'+chip(lookup(subject),'← '+lookup(subject).name)+'　主题分册 · '+initial.length+' 项</p>':'')+
   (!book?'<div class="atlas-origin">以下内容汇自 '+chapters.length+' 份分册 · 选中条目后可查看来源 Markdown</div>':'')+
   (book&&g.memo?'<p class="atlas-memo">'+esc(g.memo)+'</p>':'')+
   '<div class="atlas-nav">'+(book?'<strong>分册检索</strong>':'<button data-view="brief">六年精华</button><button data-view="full">完整图谱 <b>'+count(nodes.length)+'</b></button>')+
   '<input type="search" aria-label="查找知识点" placeholder="'+(book?'本册查找':subject==='english'?'查单词或句型':'查字词或知识点')+'"></div>'+
   total+'<details><summary>掌握标准与数据范围</summary><p>'+esc(g.rule)+' 练习为批量模拟，作品摘录为情境模拟。这里仅收录有观察的条目，不能据此推算全部词汇量、课程覆盖率或考试成绩。</p></details>'+
   '<div class="ab-summary">'+(book?'':brief)+'</div><div class="ab-catalog"></div><div class="ab-detail" aria-live="polite"></div><div class="ab-results"></div></section>';
 function mount(el,resume){
  const part=s=>el.querySelector(s),input=part('input');
  const arg=location.hash.split('/')[1];
  let view=book?'full':'brief',type='',status=-1,selected=book?null:find.has(arg)?arg:g.featured,limit=128;
  let touched=false;
  if(resume){
    ({view,type,status,selected,limit,touched}=resume);
    input.value=resume.q;
  }
  el.snapshot=()=>{
    const q=input.value.trim().toLowerCase();
    const active=find.get(selected);
    const rows=initial.filter(n=>(!type||n.kind===type)&&(status===-1||n.status===status)&&(!q||[n.label,n.topic,n.domain,n.note].some(t=>t.toLowerCase().includes(q))));
    const targets=[];
    if(touched&&active)targets.push({file:active.file,target:active.sourceLine});
    else if(q||type){
      for(const n of rows)if(!targets.some(t=>t.file===n.file))targets.push({file:n.file,target:q?n.sourceLine:n.heading});
    }
    const fallback=view==='full'&&!book?'## 分册索引':'';
    return {view,type,status,selected,limit,touched,q:input.value,scroll:window.scrollY,origin:page.id,targets,fallback};
  };
  function detail(){
    const box=part('.ab-detail');
    for(const b of el.querySelectorAll('[data-point]'))b.setAttribute('aria-pressed',String(selected===b.dataset.point));
    if(!selected){box.innerHTML='';return}
    const n=find.get(selected),chapter=chapters.find(c=>c.domain===n.domain);
    const samples=n.samples.map(i=>events[i]);
    const evidence=samples.map(e=>{
     const src=lookup(e.id),info=infos.get(e.id);
     const title=info.kind==='practice'?years[info.grade-1]+info.term[0]+' · '+(info.term==='上学期'?'校内':'家中'):years[info.grade-1][0]+' · '+src.name.split('-').slice(1).join('-');
     return '<div class="kn-event">'+chip(src,title)+'<b>'+signs[e.sign]+'</b><span>'+esc(e.text)+'</span></div>';
    }).join('');
    const related=new Set(paths.filter(p=>p.includes(n.key)).flatMap(p=>p.slice(1)));
    related.delete(n.key);
    const across=(n.cross||[]).map(ref=>'<button class="atlas-cross" data-cross="'+ref.subject+'/'+ref.key+'">'+esc(lookup(ref.subject).name+' · '+ref.label)+' ↗</button>').join(' ');
    const peers=nodes.filter(x=>x.topic===n.topic&&x.domain===n.domain&&x!==n);
    const summary=n.note||(samples.some(e=>infos.get(e.id).kind==='practice')?'仅保留各学期的练习结果，未模拟逐题原文。':'');
    const near=!related.size&&peers.length?'<div class="kn-related">同主题　'+peers.slice(0,5).map(x=>pill(x)).join(' ')+'</div>':'';
    box.innerHTML='<div class="kn-detail"><div class="kn-title"><strong>'+esc(n.label)+'</strong><span class="s'+n.status+'">'+states[n.status]+'</span><small>'+chip(lookup(chapter.id),n.domain)+'　'+esc(n.topic)+'</small></div>'+
     (summary?'<p>'+esc(summary)+'</p>':'')+evidence+near+(across?'<div class="kn-related">跨学科　'+across+'</div>':'')+(related.size?'<div class="kn-related">关联　'+[...related].map(k=>pill(find.get(k))).join(' ')+'</div>':'')+'</div>';
  }
  function render(){
    const full=view==='full',q=input.value.trim().toLowerCase();
    part('.ab-summary').hidden=full;
    for(const b of el.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
    for(const b of el.querySelectorAll('[data-type]'))b.setAttribute('aria-pressed',String(type===b.dataset.type&&status===+b.dataset.status));
    const catalog=part('.ab-catalog'),results=part('.ab-results');
    catalog.innerHTML='';results.innerHTML='';
    if(!full){detail();return}
    const matches=initial.filter(n=>(!type||n.kind===type)&&(status<0||n.status===status)&&(!q||[n.label,n.topic,n.domain,n.note].some(t=>t.toLowerCase().includes(q))));
    const overview=!book&&!q&&!type;
    catalog.innerHTML='<div class="ab-filter"><strong>'+(overview?chapters.length+' 个主题分册':(type||'全部')+(status<0?'':' · '+states[status])+'　'+count(matches.length)+' 项')+'</strong><button data-clear>'+(q||type?'清除筛选':book?'回到本册开头':'选分册查看完整 Markdown')+'</button></div>';
    if(overview){
      results.innerHTML='<div class="ab-books">'+chapters.map(c=>{
        const contents=matches.filter(n=>n.domain===c.domain);
        const values=bins(contents);
        return '<button data-file="'+c.id+'"><b>'+esc(c.domain)+'</b><small>'+count(contents.length)+' 项　›</small><span class="ab-band">'+values.map((v,i)=>'<span class="ab-fill s'+i+'" style="width:'+v/contents.length*100+'%"></span>').join('')+'</span><span class="ab-total">'+values.map((v,i)=>'<span class="s'+i+'">'+dot+v+'</span>').join('')+'</span></button>';
      }).join('')+'</div>';
    }else{
      const slice=matches.slice(0,limit);
      let html='',last='';
      for(const n of slice){
        const heading=(book?'':n.domain+'　/　')+n.topic;
        if(last!==heading){html+='<h3>'+esc(heading)+'</h3>';last=heading}
        html+=pill(n)+' ';
      }
      results.innerHTML='<div class="kn-items">'+(html||'<p>当前范围没有匹配条目。</p>')+'</div>'+
       (matches.length>limit?'<button class="ab-more" data-more>继续显示 · 还有 '+(matches.length-limit)+' 项</button>':'');
    }
    detail();
  }
  function reset(next){
    view=next;type='';input.value='';status=-1;limit=128;selected=view==='brief'?g.featured:null;
  }
  input.oninput=()=>{touched=false;view='full';selected=null;limit=128;render()};
  input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')part('.kn-items button')?.click()};
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.dataset.file)return;
    if(b.dataset.cross){go(b.dataset.cross);return}
    if(b.dataset.point){
      selected=b.dataset.point;touched=true;detail();
      const d=part('.ab-detail'),rect=d.getBoundingClientRect();
      if(rect.top<70||rect.bottom>innerHeight)d.scrollIntoView({block:'center'});
      return;
    }
    touched=false;
    if(b.dataset.view)reset(b.dataset.view);
    else if(b.hasAttribute('data-clear'))reset('full');
    else if(b.dataset.type){
     view='full';selected=null;limit=128;
     if(type===b.dataset.type&&status===+b.dataset.status){type='';status=-1}
     else{type=b.dataset.type;status=+b.dataset.status}
    }else if(b.hasAttribute('data-more'))limit+=96;
    else return;
    render();
  });
  render();
  if(!resume&&!book&&find.has(arg))requestAnimationFrame(()=>{if(el.isConnected)part('.ab-detail').scrollIntoView({block:'center'})});
 }
 return {body,mount};
}
