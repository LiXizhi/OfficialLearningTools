// Facts and model interpretations stay separate. Never promote on play time or on retries.
const eventLabel={welcome:'邀请新朋友到家',buy:'完成试买',drive:'送货车到店',fair:'开放集市',stuck:'试车未到店',cost:'试买超出预算',peer:'同桌联机',visit:'查看同桌的修改',world:'在 Web Paracraft 体验',edit:'布置场景',save:'保存作品'};
eventLabel.ask='请 AI 提供灵感';
eventLabel.landmark='家旁还缺少地标';
eventLabel.market='集市布置还没完成';
const channel='aichat.external-tool.v1';
const embedded=window.parent!==window;
const pending=new Map();
let quietReviews=false,hosted=false,connected=false,session=0,account=false;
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
        quietReviews=hosted&&m.clubReviewVersion===1;
        if(!started)start(m.value,m.storage);
        else setupEvidence();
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
async function assess(work,background=false){
    const s=state,plan=evidencePlan[work.week-1];
    const originalReflection=work.reflection;
    const prior=s.works.find(w=>w.week===work.week&&w.at<work.at&&!w.imported);
    const evidence=traceOf(s,work);
    const data={候选指标:plan.ids.map(i=>[i,indicators[i]]),取证要求:plan.hint,知识线索:plan.anchor,
        本周观察方向:plan.force+'，一'+plan.star+'。只作参考，无依据留空。',
        ...summary({...work,events:evidence,notes:[]}),活动:evidence.map(e=>[eventLabel[e.kind],e.detail]),
        版本差异:prior?Object.keys({...prior.grid,...work.grid}).filter(i=>prior.grid[i]!==work.grid[i]).map(i=>[+i,tiles[prior.grid[i]]||'空',tiles[work.grid[i]]||'空']):undefined,
        试卖价格:work.week===2&&work.product?work.price:undefined,集市规则:work.week===4?work.rule:undefined,
        自述:work.reflection||work.mine,协助:work.help};
    const text=await request('ask',{mode:'review',background:quietReviews,data});
    if(state!==s||background&&!autoEnabled||work.reflection!==originalReflection||!sourcesOf(s).includes(work)||s.notes.some(n=>n.at===work.at))return;
    const out=JSON.parse(text.trim().replace(/^\x60\x60\x60(?:json)?\s*|\x60\x60\x60$/g,''));
    if(!Array.isArray(out.levels)||out.levels.length!==6||!out.levels.every(i=>Number.isInteger(i)&&i>=0&&i<=6)
       ||!['fact','next','family','skill'].every(k=>typeof out[k]==='string'&&out[k].trim()))throw Error('本次评价资料不足');
    if(!evidence.some(e=>e.kind==='edit'||e.kind==='fair')&&!work.mine&&!work.reflection)out.levels.fill(0);
    if(!evidence.some(ownEvent))out.levels.fill(0);
    if(!evidence.some(e=>e.kind==='ask')&&!/AI|智能|助手/i.test(work.help))out.levels[5]=0;
    if(!work.mine&&!work.reflection)out.levels[4]=0;
    const mirror=mirrorFor(out.mirror,work,evidence);
    s.notes.push({mirror,normSchema:ClubNorms.schema,usedReflection:!!originalReflection,at:work.at,week:work.week,levels:out.levels,fact:clean(out.fact),skill:clean(out.skill),next:clean(out.next),family:clean(out.family)});
    persist();
    if(background)return;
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
        '','## 三证一星 · 社团观察，未经学校确认',...proofText(s),'','## AI 观察与下一步',...notes.flatMap(n=>['- 版本 '+n.at+' · '+n.fact,'  - '+n.skill,'  - '+n.next])].join('\n');
}
