import {weeks,skills,stages} from './course.mjs';
export const version='SKY56 · SIM-01';
export const anchors=weeks.filter(x=>x.skill!==null);
export const pairs=skills.map((_,i)=>anchors.filter(x=>x.skill===i));
// Synthetic L3 event flags. A criterion is checked against the task-specific
// observable predicate in course.mjs. No grade or percentile as input.
const independent='own trial', revised=independent+' feedback change retest', moved=revised+' variant reuse';
const examples={
 1:revised,2:revised,3:moved,4:independent,5:revised,6:revised,
 9:moved,10:revised,11:moved,12:revised,13:independent,14:moved
};
function record(x,events){
 return {week:x.w,condition:x.mode,artifact:x.id,events:events.split(' '),observed:true};
}
export const child={id:'云朵17',site:'holdout',rows:anchors.map(x=>record(x,
 examples[x.w]+' explain '+x.checks[0]+([4,13].includes(x.w)?'':' '+x.checks[1])))};
function has(r,...names){return names.every(k=>r.events.includes(k))}
export function judge(person,x){
 const rows=person.rows.filter(r=>r.week===x.w);
 if(rows.length!==1)return null;
 const r=rows[0];
 if(!r.observed||r.condition!==x.mode||!r.artifact||!has(r,'trial')||!has(r,'own')&&!has(r,'copy'))return null;
 let level=has(r,'own')?2:1;
 if(level===2&&has(r,'feedback','change','retest'))level=3;
 if(level===3&&has(r,'variant','reuse'))level=4;
 if(level===4&&has(r,'original','tested'))level=5;
 if(level===5&&has(r,'peerReproduced','taught'))level=6;
 const checks=x.checks.map(k=>has(r,k));
 const status=has(r,'explain')&&checks.some(Boolean)?Number(checks.every(Boolean)):null;
 return {level,status,passed:checks};
}
export function stable(p,pair){
 const rows=pair.map(x=>judge(p,x)?.level).filter(Boolean);
 return rows.length===2?Math.min(...rows):null;
}
export function simulate(){
 let seed=20261227;
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 return Array.from({length:360},(_,i)=>{
   const rows=[],practice=roll()*.25-.125,mentor=i%31===0;
   for(const x of anchors){
     if(roll()<.055)continue;
     let e=roll()<.08?'copy trial':independent;
     if(e===independent&&roll()<.73+practice){
       e+=' feedback change retest';
       if(roll()<[.48,.52,.56,.35,.39,.45][x.skill]+practice){
         e+=' variant reuse';
         if(roll()<.19){e+=' original tested';if(roll()<.25)e+=' taught peerReproduced'}
       }
     }
     if(mentor)e=moved+' original tested'+(i%2?'':' taught peerReproduced');
     if(roll()<.93)e+=' explain';
     if(roll()<.94)e+=' '+x.checks[0];
     if(roll()<[.64,.55,.50,.82,.69,.57,0,0,.48,.37,.32,.63,.46,.34][x.w-1]+practice)e+=' '+x.checks[1];
     rows.push(record(x,e));
   }
   return {id:'S'+i,site:'校'+(i%6+1),rows};
 });
}
const sum=a=>a.reduce((a,b)=>a+b,0);
export const pct=(n,d)=>Math.round(100*n/d)+'%';
export function group(source,score){
 const unique=new Map();
 for(const p of source){
   if(p.id===child.id)continue;
   if(unique.has(p.id)&&JSON.stringify(unique.get(p.id))!==JSON.stringify(p))throw Error('重复代号的资料冲突');
   unique.set(p.id,p);
 }
 const values=[],sites=new Map();
 for(const p of unique.values()){
    const v=score(p);if(v==null)continue;
    values.push(v);sites.set(p.site,(sites.get(p.site)||0)+1);
 }
 const n=values.length,largest=Math.max(0,...sites.values());
 if(n<100||sites.size<3||largest*2>n)return null;
 values.sort((a,b)=>a-b);
 return {n,sites:sites.size,largest,values,low:values[Math.ceil(n*.25)-1],high:values[Math.ceil(n*.75)-1]};
}
export function study(source=simulate()){
 const areas=pairs.map((pair,i)=>{
   const g=group(source,p=>stable(p,pair)),value=stable(child,pair);
   const counts=Array.from({length:6},(_,i)=>g.values.filter(v=>v===i+1).length);
   const less=sum(counts.slice(0,value-1)),equal=counts[value-1];
   return {pair,i,label:skills[i],value,bright:Math.max(...pair.map(x=>judge(child,x).level)),...g,counts,less,equal,
      mid:pct(less+equal/2,g.n),where:value>g.high?'高于常见区间':value<g.low?'低于常见区间':'在常见区间内'};
 });
 const indicators=anchors.map(x=>{
   const g=group(source,p=>judge(p,x)?.status),yes=sum(g.values);
   return {...x,...judge(child,x),...g,yes,rate:pct(yes,g.n)};
 }).sort((a,b)=>a.tag-b.tag);
 return {areas,indicators};
}
export function brainNote({areas,indicators}){
 return ['# 云朵17 · 模拟第二大脑 · 云上邮局','',
 '仅供演示，所有人物、引语、作品与常模均为虚构。私人记录，学校评价待本人确认和教师复核。',
 '','## 作品与事件',...weeks.map(x=>'\n### '+x.id+' · '+x.work+'\n\n'+x.trace+'\n\n'+(x.voice?'个人回看「'+x.voice+'」':'没有本人反思。')+'\n\n知识链接　[['+x.anchor+']]　→　'+(weeks[x.w]?'[['+weeks[x.w].anchor+']]':'[[失联恢复]]')),
 '','## 知识与技能',...indicators.map(x=>'- '+x.anchor+' · 指标 '+x.tag+' · '+(x.status?'做到':'正在做到')+' · '+x.id+' · '+x.checks.filter((_,i)=>!x.passed[i]).map(k=>'待观察「'+k+'」').join('')),
 '','## 社团能力',...areas.map(a=>'- '+a.label+' · 稳定 L'+a.value+' '+stages[a.value]+' · 最高观察 L'+a.bright+' · '+a.pair.map(x=>x.id).join(' / ')),
 '','## 给下次 AI 伙伴','先读取 E13、E16 和孩子想修复失联的意愿。扮演副塔，约好一次漏发信号。只在孩子求助时提示。若他与同桌共同约定恢复规则并完成复试，记下本人改动和搭档确认，等待另一个情境。独自试玩时不推断协作。','',
 '常模版本 '+version+' 只作报告参照，另存于研究层。禁止把群体位置、星标或模拟代号注入陪玩角色。'].join('\n');
}
