// Interaction for a projection of the embedded Markdown knowledge tables.
function knowledgeView(graph){
 const {nodes,events,paths,states,types,featured,rule,signs}=graph;
 const byKey=k=>nodes.find(n=>n.key===k);
 const node=(key,selected=false)=>{
   const n=byKey(key);
   return '<button class="kn-node s'+n.status+'" data-know="'+key+'" aria-pressed="'+selected+'" title="'+states[n.status]+' · '+esc(n.label)+'"><i></i>'+esc(n.label)+'</button>';
 };
 const routes=paths.map(([name,...ids])=>'<div class="kn-path"><b>'+name+'</b>'+ids.map(k=>node(k,k===featured)).join('<span>→</span>')+'</div>').join('');
 const groups=types.map(type=>{
  const group=nodes.filter(n=>n.kind===type);
  const counts=states.map((s,i)=>'<button class="s'+i+'" data-category="'+type+'" data-state="'+i+'" aria-pressed="false"><i></i>'+s+' <b>'+group.filter(n=>n.status===i).length+'</b></button>').join('');
  return '<div class="kn-count"><button data-category="'+type+'" data-state="-1" aria-pressed="false">'+type+' <b>'+group.length+'</b></button>'+counts+'</div>';
 }).join('');
 const body='<div class="knowledge"><div class="kn-heading"><h2>知识图谱</h2><span>六年作品中有记录的'+types.join('与')+'</span></div>'+
  groups+'<details><summary>怎样判断掌握程度</summary><p>'+rule+'</p></details>'+
  '<div class="kn-map">'+routes+'</div><div class="kn-detail" aria-live="polite"></div>'+
  '<div class="kn-bar"><strong>全部条目</strong><input type="search" aria-label="查找知识点" placeholder="'+(types.length>1?'查单词或句型':'查数学知识点')+'"><button data-reset>重置</button></div>'+
  '<div class="kn-items"></div></div>';
 function mount(el){
  let current=featured,type='',status=-1;
  const part=s=>el.querySelector(s);
  const input=part('input');
  function select(key,scroll){
    current=key;
    const n=byKey(key),seen=n.samples.map(i=>events[i]);
    const sources=new Set(seen.filter(e=>e.sign==='+').map(e=>e.project)).size;
    const related=new Set(paths.filter(p=>p.includes(key)).flatMap(p=>p.slice(1)));
    for(const e of seen)for(const k of e.keys)if(byKey(k).kind!==n.kind)related.add(k);
    related.delete(key);
    const rows=seen.map(e=>{
     const f=lookup(e.id),info=infos.get(f.id);
     return '<div class="kn-event">'+chip(f,years[info.grade-1][0]+' · '+(info.kind==='play'?'家中 · ':'')+f.name.split('-').slice(1).join('-'))+'<b>'+signs[e.sign]+'</b><span>'+esc(e.text)+'</span></div>';
    }).join('');
    part('.kn-detail').innerHTML='<div class="kn-title"><strong>'+esc(n.label)+'</strong><span class="s'+n.status+'"><i></i>'+states[n.status]+'</span><small>'+(sources?sources+' 件作品独立用对':'暂无独立用对的记录')+'</small></div>'+
     (n.note?'<p>'+esc(n.note)+'</p>':'')+rows+
     (related.size?'<div class="kn-related">关联　'+[...related].map(k=>node(k)).join(' ')+'</div>':'');
    for(const b of el.querySelectorAll('[data-know]'))b.setAttribute('aria-pressed',String(b.dataset.know===key));
    if(scroll)part('.kn-detail').scrollIntoView({block:'nearest'});
  }
  function update(){
    const q=input.value.trim().toLowerCase();
    const entries=nodes.filter(n=>(!type||n.kind===type)&&(status===-1||status===n.status)&&
     [n.topic,n.label,n.note].some(s=>s.toLowerCase().includes(q)));
    for(const b of el.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',String(b.dataset.category===type&&Number(b.dataset.state)===status));
    part('.kn-bar strong').textContent=(type||'全部条目')+(status<0?'':' · '+states[status])+' '+entries.length;
    part('.kn-items').innerHTML=[...new Set(entries.map(n=>n.topic))].map(topic=>'<div><h3>'+topic+'</h3>'+
      entries.filter(n=>n.topic===topic).map(n=>node(n.key,n.key===current)).join(' ')+'</div>').join('')||'<p>当前范围内没有匹配条目。</p>';
  }
  input.oninput=update;
  input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')part('.kn-items button')?.click()};
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-know')){
      select(b.dataset.know,true);
      const detail=part('.kn-detail');
      if(detail.getBoundingClientRect().top<70)detail.scrollIntoView({block:'start'});
    }else{
      const reset=b.hasAttribute('data-reset')||b.getAttribute('aria-pressed')==='true';
      type=reset?'':b.dataset.category;status=reset?-1:+b.dataset.state;
      input.value='';update();
      if(!reset)part('.kn-bar').scrollIntoView({block:'start'});
    }
  });
  update();select(current,false);
 }
 return {body,mount};
}
