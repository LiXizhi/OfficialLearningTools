const $=s=>document.querySelector(s);
const visiting=window===parent&&location.hash.startsWith('#visit=');
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
const canvas=$('#island'), art=islandArt(canvas), localKey='ai-club:island:v1';
let state=newClub(),started=false,selected='home',hover=-1,undo=[],redo=[],route=[],step=-1;
let driveTimer,noticeTimer,idea=0,writing=Promise.resolve(),aiOn=false,cloudOn=false,dirty=false,checkpoint=0;
function showMessage(text){
    if($('#sheet').open){let node=$('#msg');if(!node){node=document.createElement('p');node.id='msg';$('#content').append(node)}node.textContent=text;return}
    $('#notice').textContent=text;$('#notice').hidden=false;clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>$('#notice').hidden=true,3500);
}
function file(name,value,type='text/plain'){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type}));
    a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function modal(title,content,large=false){
    $('#modalTitle').textContent=title;$('#content').innerHTML=content;
    $('#sheet').classList.toggle('large',large);
    if(!$('#sheet').open)$('#sheet').showModal();
    $('#sheet').scrollTop=0;
}
const closeSheet=()=>$('#sheet').close();
$('#close').onclick=closeSheet;
$('#sheet').addEventListener('click',e=>{if(e.target===$('#sheet')&&e.clientX<$('#sheet').getBoundingClientRect().left)closeSheet()});
function log(kind,detail=''){
    if(!visiting)ClubNorms.record(state,kind,room?.live===true);
    let last=state.events.at(-1);
    if(kind==='edit'&&last?.kind==='edit'&&last.w===state.week&&last.detail===detail){last.count++;last.at=Date.now();return}
    state.events.push({kind,detail:clean(detail),w:state.week,at:Date.now(),count:1});
    if(state.events.length>480)state.events.splice(0,64);
}
function persist(mark=true){
    if(visiting){$('#status').textContent='副本 · 仅此页';return Promise.resolve()}
    if(mark){state.updated=Date.now();dirty=true}
    const data=JSON.stringify({...personalState(),checkpoint,autoLocal:autoEnabled,localReference:referencePack});
    writing=writing.then(async()=>{
        try{
            if(embedded)await request('save',{value:data});else localStorage.setItem(localKey,data);
            $('#status').textContent=cloudOn?'本机 · 待同步':account?'账号本机已存':embedded?'本次会话已存':'本机已存';
        }catch{$('#status').textContent='未保存 · 请导出'}
    });
    return writing;
}
function start(raw,storage=true){
    if(started)return;started=true;
    try{
        if(raw){
            state=asClub(JSON.parse(raw));
            checkpoint=Number.isSafeInteger(state.checkpoint)?state.checkpoint:0;
            autoEnabled=quietReviews&&state.autoLocal===true;
            try{if(state.localReference)referencePack=ClubNorms.reference(state.localReference)}catch{referencePack=null}
            delete state.localReference;
            delete state.checkpoint;delete state.autoLocal;
        }
    }catch{storage=false;showMessage('档案读取失败，请先检查备份')}
    setupEvidence();
    if(!hosted)$('#prompt').placeholder='离线体验 · 点箭头换灵感';
    $('#status').textContent=!storage?'临时体验':account?'账号本机':embedded?'本次会话':'本机体验';
    const n=Number(location.hash.match(/^#week-([1-4])$/)?.[1]);
    select(n||state.week);
    if(location.hash==='#plan')plan();
    if(visiting){$('#status').textContent='副本 · 仅此页';openVisit(location.hash.slice(7))}
}
function draw(){
    art.scene(state.grid,hover,hover>=0&&hover!==pier?selected:'',route,step,{home:state.home,shop:state.product,stall:state.fair});
}
function refresh(){
    draw();
    const tasks=weekTasks(state,state.week);
    $('#tasks').innerHTML=tasks.map(([t,d])=>'<li class="'+(d?'done':'')+'">'+t+'</li>').join('');
    $('#progress').textContent=tasks.filter(a=>a[1]).length+' / 3';
    $('#weeks').querySelectorAll('button').forEach((b,i)=>b.textContent=(weekTasks(state,i+1).every(a=>a[1])?'✓ ':'0')+(i+1)+' '+clubWeeks[i].title);
    $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length;
}
function select(w){
    if(!Number.isInteger(w)||w<1||w>4)return;
    const l=clubWeeks[w-1];state.week=w;hover=-1;idea=0;
    clearRoute();
    $('#chapter').textContent='第 '+w+' 周';$('h1').textContent=l.title;
    $('#goal').textContent=l.goal;$('#intro').textContent=l.make;
    const advice=state.notes.filter(n=>n.week===w).at(-1)?.next;
    $('#role').textContent=l.role;$('#dialogue').textContent=advice||l.line;
    $('#mode').textContent=advice?'上次的 AI 建议':'游戏伙伴 · 情境台词';
    $('#try').textContent=['起个名字，请阿浪来玩','开店试卖','发车测试','邀请游客开市'][w-1]+' →';
    $('#feedback').textContent='';
    $('#weeks').innerHTML=clubWeeks.slice(0,4).map(x=>'<button data-week="'+x.week+'" class="'+(x.week===w?'active':'')+'">'+(weekTasks(state,x.week).every(t=>t[1])?'✓ ':'0')+x.week+' '+x.title+'</button>').join('');
    $('#weeks').querySelectorAll('button').forEach(b=>b.onclick=()=>{select(+b.dataset.week);persist()});
    choose(['home','shop','road','stall'][w-1]);refresh();
}
function choose(type){
    selected=type;
    document.querySelectorAll('[data-piece]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piece===type)));
    $('#hint').textContent=type==='clear'?'点一下格子移除物件，码头保留':type==='road'?'点格子铺路 · 码头到小店要横竖相连':'已选'+tiles[type]+' · 点击草地放置';
}
function clearRoute(){route=[];step=-1;clearInterval(driveTimer)}
function change(i,type){
    if(!started||i<0||i>=100||i===pier)return;
    const from=state.grid[i]||'clear';if(from===type)return;
    if(type==='road'&&from==='shop'){showMessage('小店是终点，路铺到相邻格就好');return}
    const edit={i,from,type};
    undo.push(edit);redo=[];apply(i,type);
}
function apply(i,type){
    clearRoute();$('#feedback').textContent='';
    if(type==='clear')delete state.grid[i];else state.grid[i]=type;
    log('edit',tiles[type]+' · 格子 '+i);refresh();persist();sendTile(i,type);
}
function historyMove(src,dst,field){
    const edit=src.pop();if(!edit)return;dst.push(edit);apply(edit.i,edit[field]);
}
$('#undo').onclick=()=>historyMove(undo,redo,'from');
$('#redo').onclick=()=>historyMove(redo,undo,'type');
canvas.onpointermove=e=>{if(e.pointerType==='touch')return;const i=art.hit(e);if(i!==hover){hover=i;draw()}};
canvas.onpointerleave=()=>{hover=-1;draw()};
canvas.onclick=e=>{const i=art.hit(e);hover=-1;change(i,selected);draw()};
canvas.onkeydown=e=>{
    if(hover<0)hover=44;
    const d={ArrowUp:-10,ArrowDown:10,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(d)hover=Math.min(99,Math.max(0,hover+d));
    else if(['Enter',' ','Delete','Backspace'].includes(e.key))change(hover,['Delete','Backspace'].includes(e.key)?'clear':selected);
    else return;
    e.preventDefault();draw();
};
for(const [t,name] of Object.entries(tiles)){
    const b=document.createElement('button');b.dataset.piece=t;b.innerHTML='<canvas width="128" height="128"></canvas>'+name;
    islandArt(b.firstChild).icon(t);b.onclick=()=>choose(t);$('.palette').append(b);
}
function feedback(text,kind=''){
    $('#feedback').textContent=text;$('#feedback').style.color=kind?'#087665':'';
    if(kind){
        log(kind,kind==='buy'?'成交 '+state.price+' 枚':kind==='drive'?'共 '+(route.length-1)+' 格':'');
        captureMoment(kind);
        persist();
    }
    refresh();
}
function play(){
    const w=state.week;
    if(w===3){
        route=routeToShop(state.grid);clearInterval(driveTimer);
        if(!route.length){
            if(has(state.grid,'shop')){log('stuck');persist()}
            return feedback(has(state.grid,'shop')?'还没连通。找到码头上方的沙色格，从那里横竖铺到任意小店旁边。':'还没有终点，先放一间小店吧。')
        }
        step=0;feedback('小车出发了…');
        driveTimer=setInterval(()=>{
            step++;draw();
            if(step===route.length-1){clearInterval(driveTimer);feedback('送到了！经过 '+(route.length-1)+' 格。能让下一趟路更短吗？','drive')}
        },230);return;
    }
    const tasks=weekTasks(state,w);
    if(!tasks[0][1]||w!==2&&!tasks[1][1]){
        if(w===1&&has(state.grid,'home')||w===4&&has(state.grid,'stall')){
            log(w===1?'landmark':'market');persist();
        }
        return feedback('先试试 · '+tasks.find(t=>!t[1])[0]);
    }
    const key=w===1?'home':w===2?'product':'fair';
    modal(clubWeeks[w-1].title,`<label>${w===1?'家园的名字':w===2?'今天卖什么？':'给集市取名'}<input id="label" maxlength="16" value="${esc(state[key])}"></label>
      ${w===2?'<label>价格（1 至 99 枚贝壳）<input type="number" min="1" max="99" id="price" value="'+esc(state.price)+'"></label><p>小麦带了 6 枚贝壳。</p>':''}
      ${w===4?'<label>客人可以怎么玩？<input id="rule" maxlength="64" placeholder="例如，逛完两个摊就能抽一次奖" value="'+esc(state.rule)+'"></label>':''}
      <button class="primary wide" id="go">${['邀请阿浪','试卖','','开市啦'][w-1]}</button>`);
    $('#go').onclick=()=>{
        const label=$('#label').value.trim();if(!label)return showMessage('先填一个名字吧');
        if(w===2){
            let v=Number($('#price').value);if(!Number.isInteger(v)||v<1||v>99)return showMessage('请填 1 到 99 之间的整数');
            state.price=v;
        }
        if(w===4){
            state.rule=$('#rule').value.trim();if(!state.rule)return showMessage('给游客一句简单的玩法说明吧');
        }
        state[key]=label;closeSheet();
        if(w===1)feedback('阿浪找到了「'+label+'」！能用一句话给下一位朋友指路吗？','welcome');
        if(w===2){
            if(state.price>6){log('cost','标价 '+state.price+' 枚，预算 6 枚');persist();feedback('小麦还差 '+(state.price-6)+' 枚贝壳。要不要再试一个价格？')}
            else feedback('小麦买到了'+label+'，还剩 '+(6-state.price)+' 枚贝壳。','buy');
        }
        if(w===4)feedback('「'+label+'」开市了！米娅记下了玩法：'+state.rule,'fair');
    };
}
$('#try').onclick=play;
function lessonDetail(l){
    modal('第 '+l.week+' 周 · '+l.title,`<div class="panel"><b>${l.goal}</b><p>${l.make}</p></div><h3>和同桌玩</h3><p>${l.pair}</p><h3>再试一次</h3><p>${l.retry}</p><h3>观察重点</h3><p>${l.skill}</p><div class="row"><button id="back">回到地图</button>${l.week<=4?'<button id="go" class="primary">进入本周</button>':'<span class="pill">本学期计划 · 暂无互动关卡</span>'}</div>`);
    $('#back').onclick=courseMap;
    if($('#go'))$('#go').onclick=()=>{closeSheet();select(l.week);persist()};
}
function courseMap(){
    modal('小镇的 16 周',`<p>1–9 年级 · 每周 45 分钟 · 前四周开放互动。选任意一周看玩法，岛上的建造会保留。</p>
    <div class="grid">${clubWeeks.map(l=>'<button data-n="'+l.week+'" class="'+(l.week<=4?'available':'')+'"><b>第 '+l.week+' 周 · '+(l.week<=4?'进入体验':'活动计划')+'</b><strong>'+l.title+'</strong><small>'+l.goal+'</small></button>').join('')}</div>`,true);
    $('#content').querySelectorAll('button').forEach(b=>b.onclick=()=>lessonDetail(clubWeeks[b.dataset.n-1]));
}
function plan(){
    modal('教师手册 · 16 周教学计划',`<div class="panel"><b>同一主题，自由选择 · 每周 45 分钟</b><p>5 分钟用一个故事开场，35 分钟自己玩或和同桌一起创造，5 分钟保存、一句话分享。可以继续上周的作品。没在家玩也能在课堂完成。</p><p>第 4 周看每个人想做的事，第 8 周留下第一版，第 12 周邀请试玩，第 16 周每人展示至少一件有自己贡献的作品。可以是活动、故事或合作中的一部分，地块拼接自选。</p></div>
    ${clubWeeks.map(l=>'<details><summary>第 '+l.week+' 周　'+l.title+' · '+l.goal+'</summary><p>开场角色 · '+l.role+'</p><p>自由创作 · '+l.make+'</p><p>同桌玩法 · '+l.pair+'</p><p>试一试 · '+l.retry+'</p><p>观察 · '+l.skill+'。保存作品或演示本人改动，暂时没作品时从最喜欢的玩法开始。</p></details>').join('')}
    <h3>观察而不打断</h3><p>${rubric} 每项分别评价，首次记亮点，跨周重复表现才可升级。人工组织与陪伴，AI 独立评价。没有可靠证据时保留待观察。</p>
    <button id="download">下载完整计划</button>`,true);
    $('#download').onclick=()=>file('风屿小镇-16周.md','# 风屿小镇 · 1–9 年级 AI 社团课\n\n'+$('#content .panel').innerText+'\n\n'+clubWeeks.map(l=>'## 第 '+l.week+' 周 · '+l.title+'\n\n'+[l.goal,'开场角色 · '+l.role,l.make,l.pair,l.retry,'观察 · '+l.skill].join('\n\n')).join('\n\n')+'\n\n'+$('#content>p').innerText);
}
$('#map').onclick=courseMap;$('#plan').onclick=plan;$('#report').onclick=()=>growth();
$('#inspire').onclick=()=>{
    const l=clubWeeks[state.week-1];const ideas=[l.pair,l.retry,l.line];
    $('#dialogue').textContent=ideas[idea++%ideas.length];$('#mode').textContent='游戏伙伴 · 情境台词';
};
$('#prompt').onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#ask button').click()}
};
$('#ask button').onclick=async e=>{
    e.preventDefault();const input=$('#prompt'),question=clean(input.value),w=state.week;
    if(!question)return;
    if(!hosted){$('#inspire').click();$('#mode').textContent='离线灵感 · 在 AIChat 中可对话';return}
    $('#ask button').disabled=true;$('#mode').textContent='AI 正在想办法…';
    try{
        const text=await request('ask',{mode:'coach',data:{...summary(state),role:clubWeeks[w-1].role,question}});
        if(state.week===w){$('#dialogue').textContent=text.slice(0,230);$('#mode').textContent='AI 陪玩';input.value='';log('ask','请求一个点子');persist()}
    }catch{if(state.week===w){$('#inspire').click();$('#mode').textContent='AI 暂不可用 · 离线灵感'}}
    finally{$('#ask button').disabled=false}
};

function saveWork(){
    modal('保存这次创作',`<label>作品名<input id="workName" maxlength="35" value="${esc(state.home||clubWeeks[state.week-1].title)}"></label>
      <label>我想做什么，改了哪里？<textarea id="mine" maxlength="160" placeholder="可以写下我的想法，或当面演示。"></textarea></label>
      <label>谁帮过我？<input id="help" maxlength="80" placeholder="独立完成、同桌做了……、AI 帮我……"></label>
      <label>关联个人 Paracraft 世界（选填）<input id="pid" inputmode="numeric" maxlength="12" placeholder="已保存的世界编号" value="${esc(state.pid)}"></label>
      ${hosted?'<label><input type="checkbox" style="display:inline;width:auto" id="review" '+(aiOn?'checked':'')+'> 保存时请 AI 自动整理成长记录</label><small>将本次创作自述、帮助说明和关键活动摘要交给当前模型分析，可能产生模型用量。不要填姓名等私人信息。</small>':'<p>本机可保存、回看和导出。在 AIChat 官方课程中可启用模型评价。</p>'}
      <div class="row"><button id="go" class="primary">保存为新版本</button></div>`);
    $('#go').onclick=async()=>{
        const title=$('#workName').value.trim();
        if(!title)return showMessage('请给作品起个名字');
        const pid=$('#pid').value.trim();
        if(pid&&!validPid(pid))return showMessage('世界编号应为正整数');
        if(state.works.length>=80)return showMessage('已保存 80 个版本，请先导出备份并清理旧版本。');
        const {home,price,product,rule,fair,week,grid}=state;
        const work={at:Date.now(),week,title,grid:{...grid},mine:$('#mine').value.trim(),help:$('#help').value.trim(),home,price,product,rule:rule||'',fair};
        state.pid=work.pid=pid;
        work.at=nextVersion(state);work.trace=collectTrace(state,work.week,work.at);
        aiOn=!!$('#review')?.checked;
        state.works.unshift(work);log('save');closeSheet();
        await persist();showMessage(aiOn?'已加入作品集 · AI 观察中':'已加入作品集');
        if(aiOn)try{await queueReview(work,false)}catch{showMessage('作品已保留，AI 评价未完成。可在作品集中再次尝试。')}
        if(cloudOn&&state.works.includes(work))await syncBrain().catch(err=>showMessage(err.message));
    };
}
$('#save').onclick=saveWork;
function album(){
    modal('我的作品',`<p>共 ${state.works.length} 个版本 · 合作作品也能记录自己的想法。</p><div class="grid">${state.works.map((w,i)=>'<button data-work="'+i+'"><canvas width="920" height="610" style="width:100%;background:#9dddeb;border-radius:10px"></canvas><strong>'+esc(w.title)+'</strong><small>第 '+w.week+' 周 · '+new Date(w.at).toLocaleString()+'</small></button>').join('')}</div><button id="new">保存当前作品</button>`,true);
    $('#content').querySelectorAll('[data-work]').forEach(b=>{
        const w=state.works[b.dataset.work];islandArt(b.firstChild).scene(w.grid);b.onclick=()=>workPage(w);
    });
    $('#new').onclick=saveWork;
}
function workPage(w){
    modal(w.title,`<div class="panel"><canvas width="920" height="610"></canvas></div><p>我的贡献 · ${esc(w.mine||'还没有写下')}</p><p>得到的帮助 · ${esc(w.help||'未说明')}</p>
        <div class="row"><button id="restore">恢复此版</button><button id="picture">下载展示图</button><button id="remove">删除</button></div>
        ${hosted&&w===state.works[0]&&!state.notes.some(n=>n.at===w.at)?'<p>可将自述和近期事件摘要发给当前 AI 模型进行评价。</p><button id="review">请 AI 评价</button>':''}
        ${projectButtons(w.pid)}
        <label><input id="cite" type="checkbox" style="display:inline;width:auto" ${w.cite===true?'checked':''}> 允许老师版和家长版摘要引用此作品名和周次</label>
        <p>仅影响今后生成的摘要。作品内容、个人笔记和世界编号不随报告发出。</p>
        <strong id="warn"></strong>`);
    $('#cite').onchange=e=>{w.cite=e.target.checked;persist()};
    bindProject(w.pid);
    const shot=$('#content canvas');islandArt(shot).scene(w.grid,-1,'',[],-1,{home:w.home,shop:w.product,stall:w.fair});
    $('#picture').onclick=()=>{const a=document.createElement('a');a.download='我的海岛.png';a.href=shot.toDataURL();a.click()};
    $('#restore').onclick=()=>{
        if(peerActive())return showMessage('先结束同桌联机再恢复');
        if(!again('#restore','替换未保存的岛屿？'))return;
        const {home,price,product,rule,fair,week,grid}=w;
        Object.assign(state,{home,price,product,rule,fair,week,grid:{...grid},pid:w.pid||''});undo=[];redo=[];closeSheet();select(week);persist();
    };
    $('#remove').onclick=()=>{
        if(!again('#remove','确认删除此版本及评价？'))return;
        state.works=state.works.filter(x=>x!==w);state.notes=state.notes.filter(n=>n.at!==w.at);persist();album();
    };
    if($('#review'))$('#review').onclick=async e=>{
        e.target.disabled=true;
        try{await queueReview(w,false);if(e.target.isConnected&&$('#sheet').open)growth()}catch{e.target.disabled=false;showMessage('AI 评价未完成，作品仍在。')}
    };
}
function again(id,label){
    const b=$(id);if(b.textContent===label)return true;b.textContent=label;return false;
}
$('#album').onclick=album;
let revision=null, syncing=false;
async function syncBrain(pull=false,silent=false){
    if(peerActive())throw Error('结束联机后可同步个人档案');
    if(syncing)throw Error('正在同步，请稍候');
    syncing=true;
    try{
        const data=await request('pull');
        const remote=data?asClub(JSON.parse(data)):null;
        if(pull){
            if(!remote)throw Error('还没有这个账号的社团记录');
            if(peerActive())throw Error('请先结束联机');
            state=remote;revision=data;checkpoint=state.updated;undo=[];redo=[];select(state.week);await persist(false);
        }else{
            const sameBase=revision===null&&checkpoint>0&&remote?.updated===checkpoint;
            if(data&&!sameBase&&data!==revision&&data!==JSON.stringify(state))throw Error('第二大脑已有另一份进度，已保留两端内容。请先导出本机，再读取。');
            const value=JSON.stringify(state);
            await request('push',{value,note:markdown(state)});revision=value;checkpoint=JSON.parse(value).updated;
            await persist(false);
        }
        cloudOn=true;dirty=JSON.stringify(state)!==revision;
        $('#status').textContent=dirty?'本机 · 待同步':'已接续第二大脑';
        if(!silent)showMessage('已连接 · '+(pull?'读取成功':'保存成功'));
    }finally{syncing=false}
}
function archives(){
    modal('我的档案',`<p>${visiting?'当前是临时副本，关闭窗口即离开。':embedded&&!account?'当前记录限本次会话。':'本机自动保留课程小岛。'}换电脑前请备份，公用电脑使用后请清理本机记录。独立打开时为本机体验，不识别 AIChat 账号。</p>
        ${hosted?'<div class="panel"><b>个人第二大脑</b><p>只在已绑定自己的私人空间时使用。保存岛屿、关键事实、个人作品与成长笔记。绑定同一云端项目才能在学校与家里接续，本地目录不会自动跨设备。连接后保存作品时继续同步。</p><div class="row"><button id="push">保存到第二大脑</button><button id="pull">读取个人进度</button></div></div>':''}
        <div class="row"><button id="export">导出本机档案</button><button id="import">导入档案</button><input id="pick" type="file" accept="application/json" hidden style="display:none"></div>
        <p>备份文件包含私人笔记，展示作品时请改用作品集中的展示图。</p>${referenceControls()}<button id="reset">清除本机体验</button>`);
    bindReferenceControls();
    if(hosted){
        $('#push').onclick=()=>syncBrain().catch(e=>showMessage(e.message));
        $('#pull').onclick=()=>{if(again('#pull','覆盖本机进度？'))syncBrain(true).catch(e=>showMessage(e.message))};
    }
    $('#export').onclick=()=>file('风屿小镇-个人档案.json',JSON.stringify(personalState()),'application/json');
    $('#import').onclick=()=>{if(!peerActive()&&again('#import','替换当前进度？'))$('#pick').click();else if(peerActive())showMessage('请先结束联机')};
    $('#pick').onchange=async e=>{
        try{
            const f=e.target.files[0];if(!f||f.size>450000)throw Error();
            const data=asClub(JSON.parse(await f.text()));
            if(peerActive())return;
            // Imported snapshots are portable examples, never account-verified assessments.
            state={...data,notes:[],events:[],moments:[],works:data.works.map(({trace,star,reflection,starText,...w})=>({...w,cite:false,imported:true}))};
            delete state.checkpoint;delete state.autoLocal;delete state.localReference;delete state.trials;
            state.importedLayout=true;
            undo=[];redo=[];cloudOn=false;revision=null;checkpoint=0;
            closeSheet();select(state.week);persist();showMessage('已导入创作，外部记录不参与本人评级');
        }catch{showMessage('无法读取档案，当前内容保留')}
    };
    $('#reset').onclick=()=>{
        if(peerActive())return showMessage('请先结束联机');
        if(!again('#reset','确认清除本机记录？'))return;
        state=newClub();referencePack=null;cloudOn=false;aiOn=false;autoEnabled=false;setupEvidence();revision=null;checkpoint=0;undo=[];redo=[];closeSheet();select(1);persist();
    };
}
$('#archives').onclick=archives;
window.addEventListener('DOMContentLoaded',()=>{
    if(embedded){
        post('tool:ready',{capabilities:['tool-context']});post('tool:club',{op:'init'});
        setTimeout(()=>{if(!started)start('',false)},2600);
    }else{
        try{start(visiting?'':localStorage.getItem(localKey))}catch{start('',false)}
    }
});
