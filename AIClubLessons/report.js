// Private, teacher and family previews share facts. Only the private view can
// show unshared scenes, free text, model notes and evidence controls.
const reportTitles={me:'我的成长册',teacher:'老师版 · 成长摘要',family:'家长版 · 陪伴建议'};
const labelWeek=i=>'第 '+i+' 周';
const weekColor=['#168177','#aa6322','#346caa','#a04565'];
const rowText=(name,text)=>'<div class="proof"><b>'+name+'</b><div>'+text+'</div></div>';
function refreshOpenReport(){
    const active=$('#content .reportBody');
    if(!active||!$('#sheet').open||$('#personalEdit')?.open)return;
    const pos=$('#sheet').scrollTop;
    growth(active.dataset.view,+active.dataset.week);
    $('#sheet').scrollTop=pos;
}
function reviewLabel(r){
    if(r.items.some(w=>running.has(w)))return 'AI 正在整理';
    if(r.items.some(w=>failed.has(w)))return '本次 AI 未完成，可重试';
    if(r.note)return '已有 AI 观察';
    return r.auto?'已自动留存':r.work?'已保存作品':r.trace.length?'正在探索':'等待探索';
}
function weekTabs(records,current){
    return '<div class="weekTabs">'+records.map(r=>`<button data-focus="${r.week}" aria-pressed="${current===r.week}" style="--tint:${weekColor[r.week-1]}">
        <span>0${r.week}　${r.star?'★ ':''}${clubWeeks[r.week-1].title}</span><small>${reviewLabel(r)}</small></button>`).join('')+'</div>';
}
function privateProof(r){
    const {work,child,note,star,trace,plan}=r, mirror=note?.mirror;
    const revision=hasRevision(trace);
    const suggested=mirror?.star||(revision&&trace.some(e=>e.kind==='edit'||e.kind==='cost')?'改':'');
    const reason=mirror?.star?mirror.reason:revision?'有两次不同的尝试。你可以回看哪一步是自己想到的。':'';
    const action=star?'我点亮了「一'+star.star+'」'+(star.starText?' · '+esc(star.starText):''):
        suggested?'候选 · 一'+suggested+'　'+esc(reason):'还没选择自己的问题、改法或作品。';
    const mine=child?esc(child.reflection||child.mine):'还没留下自己的话。可以以后再说。';
    const draft=mirror?.reflection?'<small>AI 回顾草稿 · '+esc(mirror.reflection)+'</small>':'';
    const source=work?'<button data-open="'+work.at+'">'+(r.auto?'回看首次快照':'查看我的作品')+'</button>':'';
    const edit=work?`<details id="personalEdit"><summary>补一句自己的话，或点亮星标</summary>
        <p>可以只挑一项。星标由你自己选，随时可改。</p>
        <label>我试了什么，发现了什么？<textarea id="ownWords" maxlength="160" placeholder="${plan.question}">${esc(work.reflection||'')}</textarea></label>
        <div class="starChoices">${['','问','改','作'].map((s,i)=>'<label><input type="radio" name="star" value="'+s+'" '+((star?.star||'')===s?'checked':'')+'>'+['暂不点亮','一问','一改','一作'][i]+'</label>').join('')}</div>
        <input id="starText" maxlength="100" aria-label="我的创新点" placeholder="写下自己的问题、改法或作品（选填）" value="${esc(star?.starText)}">
        <button id="keepReflection" class="primary">记到成长册</button></details>`:'';
    const evidence=eventStory(r.week,trace);
    const ask=hosted&&work&&!sourceNote(state,work)&&!running.has(work)?'<button id="retryReview">'+(failed.has(work)?'重新整理':'请 AI 整理')+'</button>':'';
    return `<section class="story">
        <div class="scene">${work?'<canvas id="momentArt" width="920" height="610" aria-label="本周作品快照"></canvas>':'<div class="noArt">岛上的故事<br>从一次尝试开始</div>'}
        <small>${work?esc(work.title)+' · '+new Date(work.at).toLocaleDateString():'完成当周活动时会自动留下快照'}</small>
        <div class="row">${source}${ask}</div>
        ${ask?'<small>将本次关键行为和作品说明交给模型，消耗模型用量。</small>':''}
        </div>
        <div><div class="eyebrow">三证一星 <span>${reviewLabel(r)}</span></div>
        ${rowText('作品证',(r.auto?'已留存首次完成的场景':'暂无自动快照')+' · 自存 '+r.saved.length+' 版')}
        ${rowText('过程证',esc(evidence||'试试本周的邀请，关键步骤会自动记下。'))}
        ${rowText('反思证',mine+draft)}
        ${rowText('创新星标',action)}
        ${edit}
        </div></section>
        <div class="nextIdea"><strong>下一次可以试试</strong>　${esc(note?.next||plan.question)}</div>`;
}
function publicWeeks(records,mode){
    return '<div class="publicWeeks">'+records.map(r=>{
        const grants=r.saved.filter(w=>w.cite===true);
        const progress=r.items.length?'有创作记录':r.trace.length?'正在探索':'还没有记录';
        const line=eventStory(r.week,r.trace);
        return `<article><b>${labelWeek(r.week)} · ${clubWeeks[r.week-1].title}</b><small>${progress} · ${grants.length?'获准引用 '+grants.map(w=>esc(w.title)).join('、'):'尚未分享作品名'}</small>
            <p>${esc(line||'暂无可归纳的活动。')}</p>
            <small>作品证 · ${r.work?'有记录':'待留存'}　过程证 · ${r.trace.length?'有记录':'待观察'}<br>反思证 · ${r.child?'有本人说明':'未补充'}　创新星标 · ${r.star?'自选一'+r.star.star:'未选择'}</small>
            <p><b>${mode==='teacher'?'可继续观察':'一起试一试'}</b>　${mode==='teacher'?r.plan.hint:r.plan.family}</p></article>`;
    }).join('')+'</div>';
}
function assessmentGrid(records,mode){
    const levelsHtml=levels(state).map(l=>'<div class="ability"><b>'+l.label+'</b><span>稳定 · '+clubStages[l.stable]+'</span><small>'+(l.bright>l.stable?'新表现 · '+clubStages[l.bright]:l.stable?'已有跨周证据':'等待更多依据')+'</small></div>').join('');
    const notes=state.notes.filter(n=>n.mirror);
    const matrix=forces.map(force=>{
        const seen=notes.filter(n=>n.mirror.force===force);
        const position=seen.findLast(n=>n.mirror.stage);
        return '<div><b>'+force+'</b><small>'+(position?labelWeek(position.week)+' · '+position.mirror.stage+'阶':seen.length?'已有线索，位置待观察':'待观察')+'</small></div>';
    }).join('');
    const tags=indicators.slice(1).map((name,i)=>{
        const idx=i+1;
        const matches=notes.flatMap(n=>n.mirror.tags.filter(t=>t.id===idx).map(t=>({...t,week:n.week})));
        const hit=matches.findLast(t=>t.status==='做到')||matches.at(-1);
        const weeks=records.filter(r=>r.plan.ids.includes(idx)).map(r=>r.week);
        return '<div class="indicator '+(hit?'seen':'')+'">'+idx+'　'+name+'<small>'+(hit?labelWeek(hit.week)+' · '+hit.status:weeks.length?'第 '+weeks.join('、')+' 周 · 待观察':'本月未设观察点')+'</small></div>';
    }).join('');
    return `<h3>社团六项能力</h3><p>首次表现记为亮点。同一能力在不同周主题再次展现，才计入稳定等级。</p><div class="abilityGrid">${levelsHtml}</div>
        <h3>通识课观察草稿</h3><p>四力按行为定位，不由年级或社团等级换算。1–2 年级侧重口头表达和演示。正式归档仍需教师审核、学生确认。</p>
        <div class="forceGrid">${matrix}</div>
        <details class="matrix" ${mode==='teacher'?'open':''}><summary>四维十二指标 · 查看证据线索</summary>
        <p>价值观 1–2　知识 3–4　技能 5–8　思维 9–12</p><div class="tagGrid">${tags}</div></details>`;
}
function growth(mode='me',week=state.week){
    const records=evidencePlan.map((_,i)=>weeklyRecord(state,i+1)),r=records[week-1];
    const count=records.filter(x=>x.work).length;
    const tabs=[['me','自己看'],['teacher','老师版预览'],['family','家长版预览']];
    const privateNotes=state.notes.slice().reverse().map(n=>`<article class="aiNote"><b>${labelWeek(n.week)} · AI 观察</b>
        <p>${esc(n.fact)}</p><p>${esc(n.skill)}</p><small>下次试试 · ${esc(n.next)}</small>
        <div class="row"><button data-open="${n.at}">查看对应作品</button><button data-discard="${n.at}">移除错误观察</button></div></article>`).join('');
    const family=records.filter(x=>x.work||x.trace.length).map(x=>'<p><b>'+x.plan.anchor+'</b>　'+esc(x.note?.skill||x.plan.hint)+'</p>'+(x.note?.family?'<small>家庭建议 · '+esc(x.note.family)+'</small>':'')).join('');
    modal(reportTitles[mode],`<div class="reportBody" data-view="${mode}" data-week="${week}">
        <div class="reportHead"><div>${tabs.map(([k,l])=>'<button data-mode="'+k+'" class="'+(mode===k?'active':'')+'">'+l+'</button>').join('')}</div>
        <button id="download">导出成长报告 ↓</button></div>
        <div class="journal"><b>风屿小镇　·　首月成长报告</b><span>${count} 周有作品　 ${records.filter(x=>x.star).length} 周自选星标</span></div>
        ${mode==='me'?weekTabs(records,week)+privateProof(r):'<p>仅供预览，未对外发送。只引用获准的作品名，未分享不代表没有创作。</p>'+publicWeeks(records,mode)}
        ${mode==='family'?'<h3>知识与技能</h3>'+(family||'<p>等待第一次探索。</p>'):''}
        ${assessmentGrid(records,mode)}
        ${normReport(state,mode)}
        ${mode==='me'?'<h3>成长亮点</h3><p>'+(highlights(state).join('<br>')||'期待你第一次试玩。')+'</p>'+privateNotes+'<button id="notes">下载个人笔记</button>':''}
        <p class="reportFoot">依据乔博士《AI 素养与创新能力评价体系纲要》第 4 稿整理 · 仅为社团观察。自动快照不等于本人原创，AI 草稿不代替学生自述。</p>
        </div>`,true);
    if($('#momentArt'))islandArt($('#momentArt')).scene(r.work.grid);
    const bind=(selector,fn)=>$('#content').querySelectorAll(selector).forEach(b=>b.onclick=()=>fn(b));
    bind('[data-mode]',b=>growth(b.dataset.mode,week));
    bind('[data-focus]',b=>growth(mode,+b.dataset.focus));
    bind('[data-open]',b=>{
        const w=sourcesOf(state).find(x=>x.at===+b.dataset.open);
        if(w) isMoment(state,w)?momentDetail(w):workPage(w);
    });
    bind('[data-discard]',b=>{
        if(b.textContent!=='确认移除？'){b.textContent='确认移除？';return}
        state.notes=state.notes.filter(n=>n.at!==+b.dataset.discard);persist();growth(mode,week);
    });
    if($('#keepReflection'))$('#keepReflection').onclick=()=>{
        const words=$('#ownWords').value.trim(),star=$('input[name="star"]:checked').value;
        if(words!==r.work.reflection&& (words||r.work.reflection)){
            r.work.reflection=words;
            // Keep a prior observation unless it used the changed statement.
            state.notes=state.notes.filter(n=>n.at!==r.work.at||!n.usedReflection);
        }
        const selected=r.star||r.work;
        selected.star=star;selected.starText=star?$('#starText').value.trim():'';
        persist();growth(mode,week);
    };
    if($('#retryReview'))$('#retryReview').onclick=()=>{
        queueReview(r.work,false).catch(()=>{});growth(mode,week);
    };
    if($('#notes'))$('#notes').onclick=()=>file('风屿小镇.md',markdown(state));
    $('#download').onclick=()=>exportGrowth(mode,records);
}
function momentDetail(work){
    modal('第 '+work.week+' 周 · 自动快照',`<div class="panel"><canvas width="920" height="610"></canvas></div>
        <p>首次完成时的布局，含同桌可能参与的部分。本人贡献需另行说明。</p>
        <p>${esc(eventStory(work.week,work.trace))}</p>
        <div class="row"><button id="backReport">回到成长册</button><button id="forget">移除快照及对应观察</button></div>`);
    islandArt($('#content canvas')).scene(work.grid);
    $('#backReport').onclick=()=>growth('me',work.week);
    $('#forget').onclick=()=>{
        if(!again('#forget','确认移除？'))return;
        state.moments=state.moments.filter(x=>x!==work);
        if(state.trials)delete state.trials[work.week];
        state.notes=state.notes.filter(n=>n.at!==work.at);
        persist();growth('me',work.week);
    };
}

// A static, printable copy. Public previews never receive private artwork or
// the text of a child's reflection. Do not serialize the course state or UI.
function exportGrowth(mode,records){
    const copy=$('.reportBody').cloneNode(true);
    copy.querySelectorAll('button,.reportHead,.weekTabs,.story,.nextIdea').forEach(el=>el.remove());
    copy.querySelectorAll('details').forEach(el=>el.open=true);
    if(mode==='me'){
        const pages=document.createElement('div');
        for(const r of records){
            const article=document.createElement('article');
            article.innerHTML='<h3>'+labelWeek(r.week)+' · '+clubWeeks[r.week-1].title+'</h3>'+privateProof(r);
            article.querySelectorAll('button,details,.row,.scene>small:last-child:not(:only-child)').forEach(el=>el.remove());
            const scene=article.querySelector('canvas');
            if(scene){
                islandArt(scene).scene(r.work.grid);
                const img=new Image();img.src=scene.toDataURL('image/webp',0.82);img.alt='当周布局';
                scene.replaceWith(img);
            }
            pages.append(article);
        }
        copy.querySelector('.journal').after(pages);
    }
    const title=reportTitles[mode];
    const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
        <title>${title}</title><style>
        body{font:15px/1.65 "Microsoft YaHei",sans-serif;max-width:980px;color:#173849;margin:20px auto;padding:0 3%;overflow-wrap:anywhere}
        h1,h3,b{color:#116557}h1{font-size:25px}h3{break-after:avoid;margin-bottom:8px}
        .journal,.eyebrow,.proof,.story{display:flex;justify-content:space-between;gap:15px}
        .journal{padding:14px;background:#153e47;color:white;border-radius:12px}.journal b{color:white}
        small,.reportFoot{display:block;color:#536b75}.scene{flex:0 0 30%}.scene img{width:100%;background:#9bdfe8;border-radius:8px}
        .story>div:last-child{flex:1}.proof{justify-content:flex-start;border-top:1px solid #d3e2e0;padding:5px 0}.proof b{min-width:64px}
        .abilityGrid,.tagGrid,.forceGrid,.publicWeeks{display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
        .forceGrid{grid-template-columns:repeat(4,1fr);margin-bottom:12px}.publicWeeks{grid-template-columns:1fr 1fr}
        .ability,.indicator,.forceGrid div,article{border:1px solid #d3e2e0;border-radius:10px;padding:11px;margin:8px 0;break-inside:avoid}
        .nextIdea{padding:9px 12px;margin-top:10px;background:#fff2d8}.ability b{display:block}.ability,.seen{background:#edf7f1}
        @media(max-width:680px){.story,.journal,.abilityGrid,.forceGrid,.tagGrid,.publicWeeks{display:block}}
        @media print{body{font-size:10pt;margin:0}.journal,.journal b{color:#123d48}article{margin:3px 0}p{margin:4px 0}}
        </style></head><body><h1>${title}</h1>${copy.outerHTML}</body></html>`;
    file('风屿小镇-'+title+'.html',html,'text/html;charset=utf-8');
}
