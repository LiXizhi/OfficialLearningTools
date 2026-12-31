import {createPages,grades,semesters} from './pages.mjs';
import {dimensions} from './words.mjs';
import {essence} from './essence.mjs';
import {subjects,observations,home} from './subjects.mjs';
import {projects,code,pad} from './portfolio.mjs';
import {skills,stages,weeks,tags} from '../course.mjs';
import {study,version} from '../study.mjs';
import {makeKnowledge,graphMarkdown} from './knowledge.mjs';
import {posix} from 'node:path';

const date='2027-06-30';
const clean=s=>s.replaceAll(' ','%20');
const link=(from,f,text)=>'['+text+']('+clean(posix.relative(posix.dirname(from),f.path))+')';
const titles=[...skills,...subjects.map(s=>s.name)];
const ref=i=>'[['+titles[i]+']]';
const evidence=rows=>rows.map(([i,level,text])=>({axis:skills.length+i,level,text}));
const details=rows=>rows.map(m=>'- '+ref(m.axis)+'　'+(m.level?lvl(m.level):'仅记录')+' · '+m.text).join('\n');
const fieldsFor=rows=>rows.map(m=>({...m,axis:titles[m.axis]}));
const lvl=n=>n?'L'+n+' '+stages[n]:'待观察';
function file(level,id,path,props,body){
 const name=posix.basename(path,'.md');
 const info={title:name,type:['','index','concept','source'][level],layer:level,updated:date,synthetic:true,...props};
 const header=Object.entries(info).map(([k,v])=>k+': '+(Array.isArray(v)&&v.length&&typeof v[0]==='object'?
  '[\n  '+v.map(x=>JSON.stringify(x)).join(',\n  ')+'\n]':JSON.stringify(v))).join('\n');
 return {level,id,name,path,md:'---\n'+header+'\n---\n\n'+body.trim()+'\n'};
}
function filesForPortfolio(){
 const previous=createPages().filter(f=>f.level===3);
 const original=study();
 const records=[],workFiles=[],marks=[];
 for(const p of projects()){
   const folder=semesters[p.term]+'/'+p.course+'/';
   const meta={grade:p.grade,term:p.term%2?'下学期':'上学期',course:p.course,project:p.id};
   const stamp=grades[p.grade-1]+meta.term+' · '+p.course;
   const path=folder+p.id+'-'+p.name+'.md';
   const sessions=[];
   if(p.term===10){
     p.voice=weeks[p.start+2].voice;
     p.marks=[];
     for(const week of weeks.slice(p.start-1,p.start+3)){
       const base=previous.find(f=>f.id===week.id);
       sessions.push({...base,md:base.md.replace('layer: 3','layer: 3\nkind: "lesson"\nproject: "'+p.id+'"')+'\n归入作品　'+link(base.path,{path},p.name)+'\n'});
       const m=original.indicators.find(x=>x.w===week.w);
       if(m)p.marks.push({axis:week.skill,level:m.level,source:base.id});
     }
   }else{
     for(const t of p.lessons){
      const filePath=folder+pad(t.week)+'-'+t.title+'.md';
      const more=t.week===p.start+3?'\n\n> '+p.voice:'';
      sessions.push(file(3,t.id,filePath,{...meta,kind:'lesson',week:t.week,record:t.id},
       '# '+t.title+'\n\n'+stamp+' · 第 '+t.week+' 周 · 模拟记录\n\n'+t.trace+more+
       '\n\n归入作品　'+link(filePath,{path},p.name)+'\n\n关联维度　'+p.marks.map(m=>ref(m.axis)).join(' · ')));
     }
   }
   const additions=evidence(observations[p.n]);
   const related=Array.from(new Set(p.marks.map(m=>m.axis)));
   const extra=home.find(([n])=>n===p.n);
   let continuation='';
   if(extra){
     const [,name,rows]=extra,id='F'+pad(p.grade),playPath=semesters[p.term]+'/家庭自由探索/'+id+'-'+name+'.md';
     const acts=evidence(rows);
     if(id==='F06')acts.push({axis:3,level:3,text:'换成静音交接，主动补出动作的执行者和等待条件，让搭档独立接手。'});
     const play=file(3,id,playPath,{...meta,kind:'play',context:'家庭自由探索',record:id,observations:fieldsFor(acts)},
      '# '+name+'\n\n'+grades[p.grade-1]+meta.term+' · 在家自由玩 · 模拟记录\n\n从 '+link(playPath,{path},p.name)+' 继续玩。校内和家庭共用一件作品，每个维度只取一次最高表现。\n\n'+details(acts));
     records.push(play);
     for(const m of acts)if(m.level)marks.push({axis:m.axis,level:m.level,id,work:p.id,grade:p.grade});
     continuation='\n\n回家继续玩　'+link(path,play,name);
   }
   const work=file(3,p.id,path,{...meta,kind:'work',record:p.id,lessons:sessions.map(s=>s.id),observations:fieldsFor([...p.marks,...additions].map(m=>({...m,source:m.source||p.id})))},
    '# '+p.name+'\n\n'+stamp+' · 作品 '+p.id+' · 模拟档案\n\n'+
    (p.summary?p.summary+'\n\n':'')+'> '+p.voice+continuation+'\n\n## 作品里的学科证据\n\n'+details(additions)+'\n\n## 留下的四次记录\n\n'+sessions.map((f,i)=>{
     const entry=p.lessons?.[i]||weeks[p.start+i-1];
     return '- '+link(path,f,pad(p.start+i)+' · '+entry.title)+'　'+entry.trace;
    }).join('\n')+'\n\n## 关联维度\n\n'+related.map(ref).join(' · ')+
    '\n\n'+p.marks.map(m=>skills[m.axis]+' '+lvl(m.level)+(m.source?'（'+m.source+'）':'')).join('　/　')+'\n\n同一作品的四次记录不重复计入等级。');
   workFiles.push(work);records.push(work,...sessions);
   for(const m of [...p.marks,...additions])marks.push({axis:m.axis,level:m.level,id:m.source||p.id,work:p.id,grade:p.grade});
 }
 records.push(previous.find(f=>f.id==='H'));
 return {records,marks,workFiles,original};
}
// A historical level needs corroboration in two distinct works. A recent
// counterexample belongs in the narrative even if it doesn't lower that level.
export function ladder(marks,axis,grade=6){
 const best=new Map();
 for(const m of marks.filter(m=>m.axis===axis&&m.grade<=grade)){
  if((best.get(m.work)?.level||0)<m.level)best.set(m.work,m);
 }
 const ordered=[...best.values()].sort((a,b)=>b.level-a.level||b.grade-a.grade||b.work.localeCompare(a.work));
 return {stable:ordered[1]?.level??null,peak:ordered[0]?.level??null,proof:ordered.slice(0,2).map(m=>m.id)};
}
export function createLongitudinal(){
 const {records,marks,workFiles,original}=filesForPortfolio();
 const knowledge=makeKnowledge(records);
 const byId=id=>records.find(f=>f.id===id);
 const axes=titles.map((axis,i)=>{
   const h=ladder(marks,i);
   return {axis,group:i<skills.length?'综合能力':'学科应用',...h,file:ref(i),history:grades.slice(0,6).map((_,j)=>ladder(marks,i,j+1).stable)};
 });
 const topPath='_wiki/能力雷达.md';
 const top=file(1,'radar',topPath,{learner:'云朵17',grade:6,term:'2027 春',period:'2021 秋 — 2027 春',lessons:192,works:workFiles.length,play:home.length,scale:stages.slice(1),rule:'校内外统一。同一维度在两件不同作品重复达到，按学年累计。学科仅评已观察到的应用。',radar:axes},
 `# 云朵17 的六年

2021 秋 — 2027 春 · 192 节课 · 48 件作品 · 6 次家庭探索 · 全模拟

![六项综合能力与四门学科应用](assets/radar.svg)

**同一个夜班，两种等法。** 在 ${link(topPath,byId('P47'),'雾港留言机')} 里，他画了三格表示“三拍”，玩家看成了“三个座位”。${link(topPath,byId('F06'),'回家继续玩')} 时，他用 [[语文]] 补清谁先动，用 [[英语]] 分开“等三拍”和“等到灯亮”。把绿灯移到第五拍，搭档果然在两个不同的时刻出发。[[沟通表达]] 有了新证据。

**他喜欢给自己的办法出难题。** 二年级堵好隧道，他拆回一格，看水会不会再漏。六年级 AI 给了货运方案，他先去称空箱。[[自主学习]] 和 [[解决问题]] 里都有这个习惯。

**这学期的变化**　上学期两座塔一起等信号。这学期他和搭档提前约好了谁先动，换到货仓也能接班。[[社交协作]] 首次出现迁移。[[沟通表达]] 还有个难题，怎样让人一眼分清“三拍”和“三个座位”？

**货船为什么走不了？** 他用 [[数学]] 算对了箱子和货物的总重，却在试航时同时换了箱数和货量。[[科学]] 笔记里留下的疑问是，哪一次试航能单独证明箱数的影响？

## 六项综合能力与四门学科应用

| 维度 | 一年级 | 二年级 | 三年级 | 四年级 | 五年级 | 六年级 |
|---|---|---|---|---|---|---|
${axes.map((a,i)=>'| '+ref(i)+' | '+a.history.map(v=>v?'L'+v:'—').join(' | ')+' |').join('\n')}

L1 模仿 · L2 独立 · L3 改进 · L4 迁移 · L5 创新 · L6 引领

每列截至学年末。校内和家里共用一份记录，同一维度在两件不同作品重复达到的最高等级记为稳定。一次更高的表现留作亮点。横线表示证据不够。学科等级只描述在作品里用知识的表现，不能推算考试分数或年级排名。各维度分别判断，不相加。

## 眼下想做的事

> 我下一次想坐在后面，看两个没见过我的人怎么玩。

## 六年代表作品

![六年证据](assets/network.svg)`);

 const notes=dimensions.map((d,i)=>{
   const a=axes[i],e=essence[i],path='_wiki/concepts/'+d.name+'.md';
   const selected=new Set();
   function cite(key){
    const id=/^\d+$/.test(key)?code(+key):key;
    const f=byId(id);
    selected.add(id);
    const g=f.path.split('/')[1].slice(0,1);
    return link(path,f,g+' · '+f.name.slice(f.name.indexOf('-')+1));
   }
   const parse=s=>s.replace(/\[([EF]?\d+)\]/g,(_,id)=>cite(id));
   const evidence=e.story.map(parse);
   const correction=parse(e.change);
   const pair=a.proof.map(cite);
   const orig=original.areas[i];
   const refs=original.indicators.filter(t=>t.skill===i);
   const oldRefs=refs.map(t=>({record:t.id,indicator:t.tag,status:t.status?'做到':'正在做到',yes:t.yes,n:t.n}));
   const rating=a.peak>a.stable?' · 一次亮点 '+lvl(a.peak):'';
   const cross=parse([
    '他能把故事的线索藏在镜头里，[25] 也会在 [[语文]] 中调整问句出现的位置。',
    '在家观察纸旗时，他只画实际看到的方向。[F04] [[科学]] 里保留了现实观察和模拟实验之间的区别。',
    '筛掉浅水路再量距离，回家换成高桅杆又做了一次。[38][F05] 见 [[数学]] 中的约束与求解。',
    '回家后，他补出了“主塔”这个主语，又把两种等法分别写给搭档。[F06] [[语文]] 记读者需要的信息，[[英语]] 记他能自己写出的句式。',
    '两人怎样达成约定见 [45]。约定能否写给没在场的人，是 [[语文]] 和 [[英语]] 里另一个问题。[F06]',
    '他能发现 AI 忘了空箱的重量。[46] [[数学]] 留下计算过程，[[科学]] 留下他回家试航时没有控制好的变量。[F06]'
   ][i]);
   const body=`# ${a.axis}

${lvl(a.stable)}${rating} · 一至六年级 · 模拟档案

**${e.summary}**

> ${e.line}　—— ${cite(e.quote)}

## ${e.key}

${evidence.join('\n\n')}

## 哪些地方不能一概而论

${correction}

## 同一件作品里的学科

${cross}

## 还没弄清的事

${e.next}

## 判断依据

稳定等级见 ${pair.join(' 和 ')}。同一作品的多次保存只算一次。

六上《云上邮局》同任务参照 · ${version} · 本人当期 L${orig.value}，${orig.n} 人中间一半 L${orig.low}–L${orig.high}。只解释当期任务。

${refs.map(t=>'- '+cite(t.id)+'　'+tags[t.tag]+' · '+(t.status?'做到':'正在做到')+' · 同组 '+t.yes+'/'+t.n+' 做到').join('\n')}

关联　${e.links.map(ref).join('　')}　/　[[能力雷达]]`;
   const sources=[...selected];
   return file(2,d.id,path,{group:a.group,stable:a.stable,peak:a.peak,annual:a.history,proof:a.proof,quote:code(e.quote),reference:version,evidence:oldRefs,sourceids:sources},body);
 });
 const subjectsMd=subjects.map((s,j)=>{
   const i=skills.length+j,a=axes[i],path='_wiki/concepts/'+s.name+'.md',ids=new Set();
   function cite(id){
     const f=byId(id);
     ids.add(id);
     return link(path,f,f.path.split('/')[1][0]+' · '+(id.startsWith('F')?'家中 · ':'')+f.name.split('-').slice(1).join('-'));
   }
   const story=s.story.map(line=>line.replace(/\[([PF]\d+)\]/g,(_,id)=>cite(id))).join('\n\n');
   const pair=a.proof.map(cite);
   const quote=cite(s.source);
   const higher=a.peak>a.stable?' · 一次亮点 '+lvl(a.peak):'';
   const graph=knowledge[s.id];
   const detail=graph?graphMarkdown(graph,path,byId,ids):'';
   const body=`# ${s.name}

${lvl(a.stable)}${higher} · ${s.focus} · 学科应用

**${s.summary}**

${detail}> ${s.quote}　—— ${quote}

## ${s.key}

${story}

## 证据的边界

${s.limit}

## 下次一起玩

${s.next}

## 判断依据

${pair.join(' 和 ')} 支持稳定等级。校内外同一件作品合并判断。只评价用过的知识，暂无学科常模。

关联　${s.related.map(k=>'[['+k+']]').join('　')}　/　[[能力雷达]]`;
   return file(2,s.id,path,{group:a.group,focus:s.focus,stable:a.stable,peak:a.peak,annual:a.history,proof:a.proof,quote:s.source,sourceids:[...ids]},body);
 });
 return {files:[top,...notes,...subjectsMd,...records],marks,knowledge};
}
