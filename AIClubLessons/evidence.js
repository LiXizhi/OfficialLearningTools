// The first milestone of each week has its own immutable scene and bounded
// event trail. It isn't an authored submission and doesn't consume a work slot.
const indicators=['','以人为本','可持续发展','人工智能基本原理','人工智能与社会发展','问题界定与拆解','人机交互与引导','内容甄别与评估','实践反思与优化','计算思维','系统思维','批判性思维','创新发展思维'];
const forces=['提问力','判断力','创造力','学习力'];
const evidencePlan=[
    {end:'welcome',ids:[12,8],force:'创造力',star:'作',question:'从码头上岸，朋友怎么认出你家？',anchor:'地标与方位',hint:'自己设计了哪处地标？它帮谁解决了什么问题？',family:'散步时轮流用地标带路，看看哪一种说法最容易听懂。'},
    {end:'buy',ids:[8,7],force:'学习力',star:'改',question:'小麦只有 6 枚贝壳，你是怎么决定价格的？',anchor:'预算与找零',hint:'比较试卖前后的价格。只有核验过具体 AI 建议并指出问题，才观察指标 7。',family:'拿 6 枚代币轮流开店，试试两种不同的购买方案。'},
    {end:'drive',ids:[9,8],force:'学习力',star:'改',question:'哪一格让路通了？保留树还能怎么走？',anchor:'相邻、条件与路径',hint:'说明通路条件和调整顺序。小车自动寻路不代表孩子掌握算法。',family:'一起画两条回家路线，换一个起点再试一遍。'},
    {end:'fair',ids:[12,2],force:'创造力',star:'问',question:'第一次来的客人也能玩吗？你想替谁改一条规则？',anchor:'规则与公平参与',hint:'谁提出玩法？谁改了规则？只有说明谁因此能参与，才观察公平性。',family:'请孩子当摊主，换一位新客人试试规则是否容易懂。'}
];
const sourcesOf=s=>[...s.works,...(s.moments||[])].sort((a,b)=>b.at-a.at);
const nextVersion=s=>Math.max(Date.now(),(sourcesOf(s)[0]?.at||0)+1);
const ownEvent=e=>['edit','welcome','cost','buy','drive','stuck','fair'].includes(e.kind);
const starTypes=['问','改','作'];
const sourceNote=(s,w)=>s.notes.find(n=>n.at===w?.at);
const isMoment=(s,w)=>s.moments?.includes(w);
let autoEnabled=false,reviewJobs=Promise.resolve();
const running=new Set(), failed=new WeakSet();
function setupEvidence(){
    $('#autoSetting').hidden=!quietReviews||visiting;
    $('#autoReview').checked=autoEnabled;
    $('#autoReview').onchange=e=>{
        autoEnabled=e.target.checked;
        persist();
    };
}
function collectTrace(s,week,until,wholeWeek=false){
    const prior=!wholeWeek&&s.works.find(w=>w.week===week&&!w.imported&&w.at<until);
    const all=s.events.filter(e=>e.w===week&&e.kind!=='save'&&e.at>(prior?.at||0)&&e.at<=until);
    // Preserve attempts and peer context when a long street produces many edits.
    const keep=new Set(all.filter(e=>e.kind!=='edit').slice(-12));
    for(const e of all.slice().reverse()){
        if(keep.size>=26)break;
        keep.add(e);
    }
    return all.filter(e=>keep.has(e)).map(({kind,detail,w,at})=>({kind,detail,w,at}));
}
function traceOf(s,w){
    if(!w||w.imported)return [];
    return w.trace||collectTrace(s,w.week,w.at);
}
function captureMoment(kind){
    const {week,home,price,product,rule,fair,grid}=state;
    if(visiting||evidencePlan[week-1].end!==kind||state.moments?.some(m=>m.week===week))return;
    const at=nextVersion(state);
    const work={at,week,home,price,product,rule:rule||'',fair,grid:{...grid},mine:'',help:'',
        title:clubWeeks[week-1].title+' · 首次完成',trace:collectTrace(state,week,at,true),
        normContext:ClubNorms.contextFor(state,room?.live===true)};
    (state.moments??=[]).push(work);
    const owner=state;
    const task=quietReviews&&autoEnabled?queueReview(work,true):Promise.resolve();
    task.catch(()=>{}).finally(()=>{
        if(state===owner&&isMoment(owner,work)&&cloudOn&&!peerActive()&&!syncing)
            syncBrain(false,true).catch(()=>{$('#status').textContent='本机 · 待同步'});
    });
}
function queueReview(work,background){
    if(running.has(work)||sourceNote(state,work)||work.imported)return Promise.resolve();
    const owner=state;
    running.add(work);failed.delete(work);
    const job=reviewJobs.then(async()=>{
        if(state!==owner||!sourcesOf(owner).includes(work)||background&&(!quietReviews||!autoEnabled))return;
        await assess(work,background);
    }).catch(err=>{failed.add(work);throw err}).finally(()=>{
        running.delete(work);
        if(owner===state)refreshOpenReport();
    });
    reviewJobs=job.catch(()=>{});
    return job;
}
// Model output is a private draft. Validate all identifiers and require the
// relevant evidence before showing a claim, even when a model is confident.
function mirrorFor(raw,work,trace){
    if(!raw||typeof raw!=='object'||!trace.some(ownEvent))return null;
    const plan=evidencePlan[work.week-1];
    const own=trace.some(e=>e.kind==='edit'||e.kind==='fair');
    const explanation=!!(work.mine||work.reflection);
    const changed=hasRevision(trace);
    const tags=[];
    if(Array.isArray(raw.tags))for(const t of raw.tags){
        const id=t?.id;
        if(!plan.ids.includes(id)||tags.some(x=>x.id===id)||!['做到','正在做到'].includes(t.status))continue;
        if(id===7&&(!trace.some(e=>e.kind==='ask')||!explanation))continue;
        if(id===2&&!explanation)continue;
        if(id===12&&!own||id===9&&!own||id===8&&!changed&&!explanation)continue;
        if(id===9&&!trace.some(e=>e.kind==='edit'&&e.detail.startsWith('小路'))&&!explanation)continue;
        const status=explanation?t.status:'正在做到';
        tags.push({id,status});
    }
    const force=forces.includes(raw.force)?raw.force:'';
    const stage=force&&explanation&&['认知','实践','创造'].includes(raw.stage)?raw.stage:'';
    const star=starTypes.includes(raw.star)&&clean(raw.reason)&&(
        raw.star==='作'?own:raw.star==='改'?changed||explanation:explanation)?raw.star:'';
    return {force,stage,star,reason:star?clean(raw.reason):'',reflection:clean(raw.reflection),tags};
}
function hasRevision(trace){
    const before=(a,b)=>trace.some((e,i)=>e.kind===a&&trace.slice(i+1).some(x=>x.kind===b));
    return before('cost','buy')||before('stuck','drive');
}
function eventStory(week,events){
    const es=events.filter(e=>e.w===week),labels=[];
    const edits=es.filter(e=>e.kind==='edit');
    const objects=[...new Set(edits.map(e=>(e.detail||'').split(' · ')[0]).filter(x=>Object.values(tiles).includes(x)))];
    if(objects.length)labels.push('调整了'+objects.join('、'));
    for(const e of es.filter(e=>!['edit','visit','save'].includes(e.kind)).slice(-7)){
        if(!Object.hasOwn(eventLabel,e.kind))continue;
        const label=eventLabel[e.kind];
        // Only display numeric facts in the process summary.
        const numbers=(e.detail||'').match(/\d{1,4}/g);
        if(e.kind==='cost'&&numbers)labels.push('试卖 '+numbers[0]+' 枚，超过预算');
        else if(e.kind==='buy'&&numbers)labels.push(numbers[0]+' 枚成交');
        else if(e.kind==='drive'&&numbers)labels.push('行驶 '+numbers[0]+' 格到店');
        else labels.push(label);
    }
    if(es.some(e=>e.kind==='visit'))labels.push('同桌也修改了布局，单独记录');
    return labels.join(' → ');
}
function weeklyRecord(s,week){
    const auto=s.moments?.find(m=>m.week===week);
    const saved=s.works.filter(w=>w.week===week&&!w.imported);
    const work=auto||saved[0];
    const trace=work?traceOf(s,work):s.events.filter(e=>e.w===week&&e.kind!=='save');
    const items=sourcesOf(s).filter(w=>w.week===week&&!w.imported);
    const child=items.find(w=>w.reflection)||items.find(w=>w.mine);
    const star=items.find(w=>starTypes.includes(w.star));
    const reviews=items.map(w=>({w,n:sourceNote(s,w)})).filter(r=>r.n);
    const reviewed=reviews.find(r=>r.n.mirror)||reviews[0];
    return {week,auto,saved,work,trace,child,star,items,note:reviewed?.n,reviewWork:reviewed?.w,plan:evidencePlan[week-1]};
}
function proofText(s){
    return evidencePlan.flatMap((plan,i)=>{
        const r=weeklyRecord(s,i+1);
        if(!r.work&&!r.trace.length)return [];
        const mirror=r.note?.mirror;
        return ['','### 第 '+(i+1)+' 周 · '+clubWeeks[i].title,
            '- 作品证 · '+(r.work?'版本 '+r.work.at+(r.auto?'（自动快照）':''):'暂无快照'),
            '- 过程证 · '+(eventStory(i+1,r.trace)||'未记录'),
            '- 反思证 · '+(r.child?'本人记录 #'+r.child.at+' '+clean(r.child.reflection||r.child.mine):'尚未留下本人说明'),
            '- 创新星标 · '+(r.star?'本人选择一'+r.star.star+' #'+r.star.at+' '+clean(r.star.starText):'未选择'),
            '- 知识线索 · '+plan.anchor,
            ...(mirror?['- AI 镜评草稿 #'+r.note.at+' · '+mirror.reflection,
                '- '+[mirror.force,mirror.stage,...mirror.tags.map(t=>indicators[t.id]+' '+t.status)].filter(Boolean).join(' · '),
                ...(mirror.star?['- 候选一'+mirror.star+' · '+mirror.reason]:[])]:[])];
    });
}
