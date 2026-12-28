// Facts and model interpretations stay separate. Never promote on play time or on retries.
const eventLabel={welcome:'邀请新朋友到家',buy:'完成试买',drive:'送货车到店',fair:'开放集市',stuck:'试车未到店',cost:'试买超出预算',peer:'同桌联机',visit:'查看同桌的修改',world:'在 Web Paracraft 体验',edit:'布置场景',save:'保存作品'};
eventLabel.ask='请 AI 提供灵感';
const channel='aichat.external-tool.v1';
const embedded=window.parent!==window;
const pending=new Map();
let hosted=false,connected=false,session=0,account=false;
function post(type,data={}){
    if(embedded)parent.postMessage({channel,type,...data},new URL(location.href).origin);
}
function request(op,data={}){
    if(!embedded||!connected)return Promise.reject(Error('需要从 AIChat 官方课程进入'));
    const requestId=crypto.randomUUID();
    return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{pending.delete(requestId);reject(Error('未收到回执，请核对状态'))},op==='ask'?90000:16000);
        pending.set(requestId,m=>{clearTimeout(timer);m.ok?resolve(m.value):reject(Error(m.error||'操作未完成'))});
        post('tool:club',{op,requestId,session,...data});
    });
}
window.addEventListener('message',({source,origin,data:m})=>{
    if(!embedded||source!==parent||origin!==new URL(location.href).origin||m?.channel!==channel)return;
    if(m.type==='host:club-world'&&started&&m.session===session&&m.week===state.week&&Number.isInteger(m.count)&&m.count>=0&&m.count<=20000){
        const detail='原有方块变动 '+m.count+' 块';
        if(state.events.at(-1)?.detail!==detail){log('world',detail);persist();showMessage('已记下这次 3D 观察')}
    }
    if(m.type==='host:club'){
        pending.get(m.requestId)?.(m);pending.delete(m.requestId);
    }
    if(m.type==='host:club-ready') {
        if(connected&&session!==m.session) {location.reload();return}
        if(!connected&&started){showMessage('账号连接稍晚，请重新打开课程读取个人记录');return}
        connected=true;hosted=m.ai===true;session=m.session;account=m.account===true;
        if(!started)start(m.value,m.storage);
    }
    if(m.type==='host:get-tool-context'&&started){
        const l=clubWeeks[state.week-1];
        post('tool:tool-context',{requestId:m.requestId,pageNo:state.week,totalPages:16,
            courseTitle:'风屿小镇 · AI 社团课',pageMode:'lecture',robotRole:l.role,
            context:[l.title,l.goal,l.make,l.pair,l.retry,'先让孩子自己尝试，按需给一条小提示。'].join('\n')});
    }
});
function summary(s){
    const counts={};
    for(const t of Object.values(s.grid))counts[tiles[t]]=(counts[tiles[t]]||0)+1;
    return {week:s.week,theme:clubWeeks[s.week-1].title,objects:counts,
        recent:s.events.slice(-12).map(e=>[e.w,eventLabel[e.kind],e.detail]),previous:s.notes.slice(-2).map(n=>n.next)};
}
const rubric='六项依次为'+clubSkills.join('、')+'。0 无证据，1 模仿示范，2 独立完成，3 根据反馈改进，4 迁移到新情境，5 创新，6 帮助他人学会。';
async function assess(work){
    const s=state;
    const prior=s.works[s.works.indexOf(work)+1];
    const evidence=s.events.filter(e=>e.w===work.week&&e.at>(prior?.at||0)&&e.at<=work.at).slice(-26);
    const data={...summary({...work,events:evidence,notes:[]}),活动:evidence.map(e=>[eventLabel[e.kind],e.detail]),
        版本差异:prior?Object.keys({...prior.grid,...work.grid}).filter(i=>prior.grid[i]!==work.grid[i]).map(i=>[+i,tiles[prior.grid[i]]||'空',tiles[work.grid[i]]||'空']):undefined,
        试卖价格:work.product?work.price:undefined,集市规则:work.rule,自述:work.mine,协助:work.help};
    const text=await request('ask',{mode:'review',data});
    if(state!==s||!s.works.includes(work)||s.notes.some(n=>n.at===work.at))return;
    const out=JSON.parse(text.trim().replace(/^\x60\x60\x60(?:json)?\s*|\x60\x60\x60$/g,''));
    if(!Array.isArray(out.levels)||out.levels.length!==6||!out.levels.every(i=>Number.isInteger(i)&&i>=0&&i<=6)
       ||!['fact','next','family','skill'].every(k=>typeof out[k]==='string'&&out[k].trim()))throw Error('本次评价资料不足');
    if(!evidence.some(e=>['edit','drive','buy','fair','welcome'].includes(e.kind)))out.levels.fill(0);
    if(!evidence.some(e=>e.kind==='ask')&&!/AI|智能|助手/i.test(work.help))out.levels[5]=0;
    s.notes.push({at:work.at,week:work.week,levels:out.levels,fact:clean(out.fact),skill:clean(out.skill),next:clean(out.next),family:clean(out.family)});
    persist();
    if(s.week===work.week){
        $('#mode').textContent='AI 陪玩 · 下次试试';
        $('#dialogue').textContent=clean(out.next);
    }
    showMessage('AI 已更新成长册');
}
function levels(s){
    return clubSkills.map((label,i)=>{
        // One observation per activity. Re-saving a snapshot cannot count as a second context.
        const best=new Map();
        for(const n of s.notes){
            const v=n.levels[i];
            if(Number.isInteger(v)&&v>=1&&v<=6)best.set(n.week,Math.max(v,best.get(n.week)||0));
        }
        const values=Array.from(best.values()).sort((a,b)=>b-a);
        return {label,stable:values[1]||0,bright:values[0]||0};
    });
}
function highlights(s){
    const out=[];
    for(let i=1;i<=4;i++){
        const es=s.events.filter(e=>e.w===i), did=kind=>es.some(e=>e.kind===kind);
        const t=['welcome','buy','drive','fair'][i-1];
        const before=kind=>es.findIndex(e=>e.kind===kind)>=0&&es.findIndex(e=>e.kind===kind)<es.map(e=>e.kind).lastIndexOf(t);
        if(did(t))out.push('第 '+i+' 周 · '+(i===2&&before('cost')?'从超出预算到完成试买':i===3&&before('stuck')?'测试并修通了送货路线':eventLabel[t]));
        if(did('world'))out.push('第 '+i+' 周 · 在 Web Paracraft 查看过世界变化');
    }
    return out;
}
function markdown(s){
    const notes=s.notes.slice(-40);
    return ['# 风屿小镇 · AI 社团成长记录','',...levels(s).map(l=>'- '+l.label+' · '+clubStages[l.stable]+(l.bright>l.stable?'，新表现 '+clubStages[l.bright]:'')),
        '','## 关键经历',...highlights(s).map(h=>'- '+h),'','## 我的作品',
        ...s.works.flatMap(w=>['- '+new Date(w.at).toLocaleDateString()+' '+clean(w.title)+' · 第 '+w.week+' 周 · 版本 '+w.at+(validPid(w.pid)?' · Paracraft #'+w.pid:''),'  - 自述 '+clean(w.mine),'  - 协助 '+clean(w.help)]),
        '','## AI 观察与下一步',...notes.flatMap(n=>['- 版本 '+n.at+' · '+n.fact,'  - '+n.skill,'  - '+n.next])].join('\n');
}
function growth(mode='me'){
    const list=levels(state),news=highlights(state),last=state.notes.at(-1);
    const examples=state.works.filter(w=>w.cite===true);
    const title={me:'我的成长册',teacher:'老师版 · 成长摘要',family:'家长版 · 陪伴建议'}[mode];
    modal(title,`<div class="row">${[['me','自己看'],['teacher','老师版预览'],['family','家长版预览']].map(([k,l])=>'<button data-mode="'+k+'" class="'+(mode===k?'active':'')+'">'+l+'</button>').join('')}</div>
        <p>仅在当前设备预览，未发布或发送。首次突破记为亮点，不同周再次表现后才计入稳定等级。</p>
        <div class="grid">${list.map(l=>'<div class="panel"><b>'+l.label+'</b><p>稳定 · '+clubStages[l.stable]+'</p><small>'+(l.bright>l.stable?'新表现 · '+clubStages[l.bright]:l.stable?'已跨周观察':'等待更多依据')+'</small></div>').join('')}</div>
        <h3>成长亮点</h3><p>${news.join('<br>')||'从一次建造或试玩开始，安静地创作也可以。'}</p>
        <p>已保存 ${state.works.length} 个作品版本 · ${state.notes.length} 次 AI 观察</p>
        ${mode==='me'?'':'<h3>获准引用的作品</h3><p>'+(examples.length?examples.map(w=>'第 '+w.week+' 周 · '+esc(w.title)).join('<br>'):'尚未分享。孩子可在作品详情中选择是否展示作品名。')+'</p>'}
        ${mode==='me'?'':state.notes.map(n=>'<p>第 '+n.week+' 周 · '+(n.levels.map((v,i)=>v?clubSkills[i]+'（'+clubStages[v]+'）':'').filter(Boolean).join('、')||'本次证据不足')+'</p>').join('')}
        ${mode==='teacher'?'<p>教学提示 · '+(state.works.length?'请孩子选择是否演示自己的改动。':'还没有保存的作品。可以先听听孩子喜欢什么玩法。')+'</p>':''}
        ${mode==='me'?state.notes.slice().reverse().map(n=>'<div class="panel"><b>第 '+n.week+' 周 · AI 观察</b><p>'+esc(n.fact)+'</p><p>'+esc(n.skill)+'</p><small>下次试试 · '+esc(n.next)+'</small><div class="row"><button data-source="'+n.at+'">查看对应作品</button><button data-discard="'+n.at+'">移除错误观察</button></div></div>').join(''):''}
        ${mode==='family'?'<h3>知识与技能</h3>'+(state.notes.map(n=>'<p>第 '+n.week+' 周 · '+esc(n.skill)+'</p>').join('')||'<p>暂无足够的 AI 观察，任务完成情况仅表示一次经历。</p>')+'<h3>一起试一试</h3><p>'+esc(last?.family||['散步时请孩子用地标为你带路。','逛店时请孩子挑两种商品，算算预算。','一起找一条回家的新路线，比较两条路。','轮流扮演摊主和顾客，试试孩子设计的玩法。'][state.week-1])+'</p>':''}
        <div class="row"><button id="download">导出当前摘要</button>${mode==='me'?'<button id="notes">下载个人笔记</button>':''}</div>`,true);
    $('#content').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>growth(b.dataset.mode));
    $('#content').querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>workPage(state.works.find(w=>w.at===+b.dataset.source)));
    $('#content').querySelectorAll('[data-discard]').forEach(b=>b.onclick=()=>{
        if(b.textContent!=='确认移除？'){b.textContent='确认移除？';return}
        state.notes=state.notes.filter(n=>n.at!==+b.dataset.discard);persist();growth();
    });
    $('#download').onclick=()=>file(title+'.txt',title+'\n'+Array.from($('#content').querySelectorAll('.panel,p:not(.panel p),h3')).filter(node=>!node.closest('.panel')||node.matches('.panel')).map(n=>n.innerText).join('\n'));
    if($('#notes'))$('#notes').onclick=()=>file('风屿小镇.md',markdown(state));
}
