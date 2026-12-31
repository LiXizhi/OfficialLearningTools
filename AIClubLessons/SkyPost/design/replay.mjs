// Narrow, fictional two-task demonstration. Only call with the bundled fixtures.
// A and B are the two pre-coded English checks, scored before comparison.
export const version='MOON-EN-SIM-01';
export const versionKey='club/moon/2|EN-time-v1|Y5-6|written|solo-script|school|natural|designated';
export function fixture(size=300){
 const rows=[];
 for(let i=0;i<size;i++){
   const r=i%50;
   for(const task of ['E03','E11']){
     const a=task==='E03';
     const missing=a?r<6:r>=44,initial=a?r<16:r<9,stop=a?r<20:r<12;
     const fixed=a?r%5<3:r%8<5;
     rows.push({code:'P'+i,site:'S'+Math.floor(i/50),authorized:true,key:versionKey,task,
       actor:'self',first:missing?null:[true,initial],retry:missing||initial||stop?null:[true,fixed],
       edit:!missing&&!initial&&!stop,replayed:!missing&&!initial&&!stop});
   }
 }
 return rows;
}
export function judge(r){
 const known=x=>Array.isArray(x)&&x.length===2&&x.every(b=>typeof b==='boolean');
 if(!r||r.actor!=='self'||r.key!==versionKey||!known(r.first))return null;
 const first=r.first.every(Boolean);
 const eligible=r.first[0]&&!first&&known(r.retry)&&r.edit===true&&r.replayed===true;
 const fixed=eligible?r.retry.every(Boolean):null;
 // This task offers L2/L3 opportunities only. First-pass successes do not
 // enter the improvement pair, nor do learners missing either observation.
 return {first,fixed,level:fixed===null?null:fixed?3:2};
}
function aggregate(entries){
 const n=entries.length,sites=new Map();
 for(const [site] of entries)sites.set(site,1+(sites.get(site)||0));
 if(n<100||sites.size<3||Math.max(...sites.values())>n/2)return null;
 const yes=entries.filter(([,pass])=>pass).length;
 return {n,yes,sites:sites.size,rate:Math.round(1000*yes/n)/10};
}
export function compile(rows,{reviewed=false,holdout='child'}={}){
 if(!reviewed)return null;
 const blocked=new Set([holdout]);
 const people=new Map();
 for(const r of rows){
   if(!r.code||!r.site||r.authorized!==true){blocked.add(r.code);continue}
   if(r.key!==versionKey||!['E03','E11'].includes(r.task))continue;
   if(!people.has(r.code))people.set(r.code,{site:r.site});
   const p=people.get(r.code);
   if(p.site!==r.site||p[r.task]&&JSON.stringify(p[r.task])!==JSON.stringify(r))blocked.add(r.code);
   p[r.task]=r;
 }
 const cells={firstA:[],firstB:[],a:[],b:[],pair:[]};
 for(const [code,p] of people){
   if(blocked.has(code))continue;
   const a=judge(p.E03),b=judge(p.E11);
   if(a)cells.firstA.push([p.site,a.first]);
   if(b)cells.firstB.push([p.site,b.first]);
   if(a?.level)cells.a.push([p.site,a.fixed]);
   if(b?.level)cells.b.push([p.site,b.fixed]);
   if(a?.level&&b?.level)cells.pair.push([p.site,Math.min(a.level,b.level)===3]);
 }
 const pack=Object.fromEntries(Object.entries(cells).map(([key,x])=>[key,aggregate(x)]));
 if(!Object.values(pack).some(Boolean))return null;
 if(pack.pair){
   const {n,yes}=pack.pair;
   const q=p=>Math.ceil(p*n)<=n-yes?2:3;
   pack.pair={...pack.pair,histogram:[0,n-yes,yes,0,0,0],q25:q(.25),q75:q(.75)};
 }
 return {version,synthetic:true,key:versionKey,...pack};
}
export function replay(scenario='both',evidence=null){
 if(!['both','one','peer','small','withdraw'].includes(scenario))throw Error('unknown scenario');
 const pack=compile(fixture(scenario==='small'?60:300),{reviewed:true});
 const events=task=>({
   code:'child',key:versionKey,task,actor:task==='E11'&&scenario==='peer'?'peer':'self',
   first:[true,false],edit:true,replayed:true,retry:[true,true]
 });
 const a=judge(evidence?evidence.find(r=>r.task==='E03'):events('E03'));
 const b=['one','withdraw'].includes(scenario)?null:judge(evidence?evidence.find(r=>r.task==='E11'):events('E11'));
 const level=a?.level&&b?.level?Math.min(a.level,b.level):2; // existing L2 from the original notes
 const scope='英语 · 短指令中的时间条件';
 const summary=level===3?'他能根据实际结果发现英文指令漏掉的时间条件。写给别人和读别人的约定时，都能自己修正并重试。首次就把条件说准、听全还不稳定。':'他能独立使用短句。写给守门人的留言时，他已能自己补上时间条件。换到理解别人的约定，还缺少一次可归给本人的独立复验。';
 return {scenario,scope,level,summary,pack,a,b};
}
