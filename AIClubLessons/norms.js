// Shared by the file:// lesson and the offline research utility. Keep this
// codec independent of UI and account state. Only allowlisted ordinal cells
// can cross the boundary. A missing observation has no score.
globalThis.ClubNorms=(()=>{
    const schema='wind-isle/first-month/1';
    const minN=100,minSites=3;
    const allowed=[[12,8],[8,7],[9,8],[12,2]];
    const contexts=['individual','pair','ai','pair-ai'];
    const outcomes=[['landmark','welcome'],['cost','buy'],['stuck','drive'],['market','fair']];
    const versions=/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,39}$/;
    const int=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
    function check(ok){if(!ok)throw Error('常模版本、分组或样本格式不匹配')}
    function size(week,metric){
        if(metric==='first'||metric==='retry')return 2;
        if(/^ability[1-6]$/.test(metric))return 6;
        if(/^force[1-4]$/.test(metric))return 3;
        if(allowed[week-1]?.some(id=>metric==='tag'+id))return 2;
        return 0;
    }
    function keyInfo(key){
        const [w,context,metric,...extra]=key.split('/');
        check(/^[1-4]$/.test(w)&&contexts.includes(context.replace(/-explained$/,''))&&extra.length===0&&size(+w,metric));
        check(!context.endsWith('-explained')||!['first','retry'].includes(metric));
        return {week:+w,context,metric,bins:size(+w,metric)};
    }
    // Only the first try and, after a failure, the very next completed try.
    // Do not reinterpret the rolling event history as the first-ever attempt.
    function contextFor(s,paired){
        const es=s.events.filter(e=>e.w===s.week);
        const previous=s.trials?.[s.week]?.at(-1)?.context;
        const pair=paired||es.some(e=>e.kind==='peer'||e.kind==='visit')||previous?.startsWith('pair');
        const ai=es.some(e=>e.kind==='ask')||previous?.endsWith('ai');
        return contexts[Number(!!pair)+2*Number(!!ai)];
    }
    function record(s,kind,paired){
        const w=s.week;
        const value=outcomes[w-1]?.indexOf(kind)??-1;
        if(value===-1||s.importedLayout||s.moments?.some(m=>m.week===w))return;
        const trials=s.trials?.[w]||[];
        if(trials.length>=2||trials[0]?.ok)return;
        if(!trials.length&&s.events.some(e=>e.w===w&&outcomes[w-1].includes(e.kind)))return;
        (s.trials??={})[w]=trials;
        trials.push({ok:!!value,context:contextFor(s,paired)});
    }
    function validateTrials(trials){
        if(trials===undefined)return;
        check(trials&&typeof trials==='object'&&!Array.isArray(trials));
        for(const [week,rows] of Object.entries(trials)){
            check(/^[1-4]$/.test(week)&&Array.isArray(rows)&&int(rows.length,1,2)&&!(rows.length===2&&rows[0]?.ok));
            for(const row of rows)check(typeof row?.ok==='boolean'&&contexts.includes(row.context));
        }
    }
    function sample(s){
        const cells={};
        validateTrials(s.trials);
        if(!s.importedLayout)for(const [week,rows] of Object.entries(s.trials||{})){
            rows.forEach((r,i)=>cells[[week,r.context,i?'retry':'first'].join('/')]=r.ok?2:1);
            const moment=s.moments?.find(m=>m.week===+week);
            const note=s.notes.find(n=>n.at===moment?.at&&n.normSchema===schema);
            // Separate observations with a child's explanation from scene-only
            // observations. Never use a best-of-month score or a second upload.
            if(!note||!contexts.includes(moment?.normContext)||!moment.trace?.some(e=>e.kind==='edit'||e.kind==='fair'))continue;
            const prefix=week+'/'+moment.normContext+(note.usedReflection?'-explained':'')+'/';
            note.levels.forEach((v,i)=>{if(int(v,1,6))cells[prefix+'ability'+(i+1)]=v});
            const mirror=note.mirror;
            if(!mirror)continue;
            for(const tag of mirror.tags){
                if(allowed[week-1].includes(tag.id)&&['做到','正在做到'].includes(tag.status))
                    cells[prefix+'tag'+tag.id]=tag.status==='做到'?2:1;
            }
            const force=['提问力','判断力','创造力','学习力'].indexOf(mirror.force)+1;
            const stage=['认知','实践','创造'].indexOf(mirror.stage)+1;
            if(force&&stage)cells[prefix+'force'+force]=stage;
        }
        return {schema,kind:'sample',cells};
    }
    function aggregate({version,scoringChecked=false,participants}){
        check(versions.test(version)&&typeof version==='string'&&Array.isArray(participants));
        const people=new Map(),removed=new Set();
        for(const p of participants){
            check(typeof p.code==='string'&&versions.test(p.code));
            if(p.authorized!==true)removed.add(p.code);
        }
        for(const p of participants){
            if(removed.has(p.code))continue;
            check(typeof p.site==='string'&&versions.test(p.site));
            const x=p.sample;
            check(x?.kind==='sample'&&x.schema===schema&&x.cells&&typeof x.cells==='object'&&!Array.isArray(x.cells));
            if(!people.has(p.code))people.set(p.code,{site:p.site,cells:new Map()});
            const person=people.get(p.code);
            check(person.site===p.site);
            for(const [key,value] of Object.entries(x.cells)){
                const {bins,metric,week}=keyInfo(key);
                check(int(value,1,bins));
                if(scoringChecked!==true&&!['first','retry'].includes(metric))continue;
                const id=week+'/'+metric;
                const old=person.cells.get(id);
                // A conflicting second export must be reconciled at intake.
                check(!old||old.key===key&&old.value===value);
                person.cells.set(id,{key,value,bins});
            }
        }
        const groups=new Map();
        for(const p of people.values()){
            for(const {key,value,bins} of p.cells.values()){
                const {week,metric,context}=keyInfo(key);
                const first=p.cells.get(week+'/first'),retry=p.cells.get(week+'/retry');
                check(first&&(!retry||first.value===1));
                if(metric!=='first'&&metric!=='retry'){
                    // After two failed tries a milestone can still occur later.
                    const success=first.value===2?first:retry;
                    check(success);
                    if(success.value===2)check(keyInfo(success.key).context===context.replace(/-explained$/,''));
                }
                if(!groups.has(key))groups.set(key,{counts:Array(bins).fill(0),sites:new Map()});
                const g=groups.get(key);
                g.counts[value-1]++;
                g.sites.set(p.site,(g.sites.get(p.site)||0)+1);
            }
        }
        const cells={};let suppressed=0;
        for(const [key,{counts,sites}] of groups){
            const n=counts.reduce((a,b)=>a+b,0),largest=Math.max(...sites.values());
            if(n<minN||sites.size<minSites||largest*2>n){suppressed++;continue}
            // Publish only quartiles for ordinal ratings, or a rounded occurrence
            // rate for the fixed two-outcome tasks. No per-school distributions.
            const quantile=q=>{
                let total=0;
                return counts.findIndex(c=>(total+=c)>=q*n)+1;
            };
            cells[key]={n,sites:sites.size,largest,
                ...(counts.length===2?{rate:Math.round(counts[1]*100/n)}:{low:quantile(.25),high:quantile(.75)})};
        }
        return {pack:{schema,kind:'reference',version,cells},suppressed};
    }
    function reference(pack){
        check(pack?.schema===schema&&pack.kind==='reference'&&typeof pack.version==='string'&&versions.test(pack.version));
        check(pack.cells&&typeof pack.cells==='object'&&Object.keys(pack.cells).length>0);
        const cells={};
        for(const [key,row] of Object.entries(pack.cells)){
            const {bins}=keyInfo(key),{n,sites,largest,rate,low,high}=row;
            check(int(n,minN,1e9)&&int(sites,minSites,n)&&int(largest,Math.ceil(n/sites),Math.min(n/2,n-sites+1)));
            if(bins===2)check(int(rate,0,100));else check(int(low,1,bins)&&int(high,low,bins));
            cells[key]={n,sites,largest,...(bins===2?{rate}:{low,high})};
        }
        return {schema,kind:'reference',version:pack.version,cells};
    }
    function compare(s,pack){
        if(!pack)return [];
        const ref=reference(pack);
        return Object.entries(sample(s).cells).flatMap(([key,value])=>{
            const baseline=ref.cells[key];
            if(!baseline)return [];
            return [{...keyInfo(key),value,...baseline}];
        });
    }
    return {schema,minN,minSites,contextFor,record,validateTrials,sample,aggregate,reference,compare};
})();
