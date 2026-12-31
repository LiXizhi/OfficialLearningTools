import {weeks,stages,tags,forces} from '../course.mjs';
import {study,child,version} from '../study.mjs';
import {sample,comparison} from '../handoff.mjs';
import {dimensions,observations} from './words.mjs';

export const grades=Array.from('一二三四五六七八九',n=>n+'年级');
export const terms=['上学期','下学期'];
export const semesters=grades.flatMap(g=>terms.map(t=>'_docs/'+g+'/'+t));
const courseDir=semesters[10]+'/云上邮局';
const sourceName=w=>w==='H'?'H-交接副本':weeks[w-1].id+'-'+weeks[w-1].work.replace(/ v\d+$/,'');
const sourcePath=w=>courseDir+'/'+sourceName(w)+'.md';
const sourceLink=w=>'['+sourceName(w).replace('-',' · ')+'](../../'+sourcePath(w).replaceAll(' ','%20')+')';
const ref=i=>'[['+dimensions[i].name+']]';

export function createPages(){
 const {areas,indicators}=study(),pages=[];
 const add=(level,id,name,props,body)=>{
   const path=['','_wiki/','_wiki/concepts/',courseDir+'/'][level]+name+'.md';
   const info={title:name,type:['','index','concept','source'][level],layer:level,updated:'2026-12-29',synthetic:true,...props};
   const meta=['---',...Object.entries(info).map(([k,x])=>k+': '+(
    ['radar','evidence','sources'].includes(k)?'[\n  '+x.map(item=>JSON.stringify(item)).join(',\n  ')+'\n]':JSON.stringify(x)
   )),'---',''].join('\n');
   pages.push({level,id,name,path,md:meta+'\n'+body.trim()+'\n'});
 };
 const axes=areas.map(a=>({axis:a.label,stable:a.value,peak:a.bright,q25:a.low,q75:a.high,n:a.n,file:'[['+a.label+']]'}));
 add(1,'radar','能力雷达',{learner:child.id,term:'2026 秋',grade:6,scale:stages.slice(1),norm:version,radar:axes},
 `# 云朵17 的能力雷达

六年级 · 上学期 · 2026 秋 · 模拟档案

![稳定表现与单次亮点](assets/radar.svg)

**稳定优势**　[[解决问题]] 已能迁移。北线封航和近站停电时，他都先查哪些选择可行，再比远近。

**还有提升空间**　[[沟通表达]] 和 [[社交协作]] 都出现过一次改进。换了情境，他还会漏掉遇到例外时的交接办法。

## 六项核心能力

| 测评维度 | 稳定 | 最高 | 同组中间一半 | 可比人数 |
|---|---|---|---|---|
${areas.map(a=>'| '+ref(a.i)+' | L'+a.value+' '+stages[a.value]+' | L'+a.bright+' | L'+a.low+'–L'+a.high+' | '+a.n+' |').join('\n')}

两次指定观察都达到的等级记为稳定，较高的一次保留为亮点。等级独立于年级。同组使用相同任务和帮助条件，来自 6 所模拟学校。

## 维度与信源

![判定依据与旁证](assets/network.svg)`);
 for(const a of areas){
  const d=dimensions[a.i];
  const evidence=a.pair.map(({w})=>{
   const x=indicators.find(t=>t.w===w);
   return {record:x.id,source:sourcePath(w),topic:observations[w][0],level:x.level,force:forces[x.force],stage:'实践',indicator:x.tag,status:x.status?'做到':'正在做到',yes:x.yes,n:x.n};
  });
  const sources=[...evidence.map(e=>e.source),...d.extra.map(sourcePath)];
  add(2,d.id,d.name,{stable:a.value,peak:a.bright,term:'2026 秋',norm:version,evidence,sources},
  `# ${d.name}

稳定 L${a.value} ${stages[a.value]} · ${a.bright>a.value?'单次亮点 L'+a.bright+' '+stages[a.bright]:'两次均为 L'+a.value} · 六年级上学期

**${d.summary}**

## 关键证据

${a.pair.map(({w},j)=>`### ${sourceLink(w)}　${evidence[j].topic} · L${evidence[j].level}

${observations[w][1]}`).join('\n\n')}

## 还要留意

${d.limit}

旁证　${d.extra.map(sourceLink).join('　')}

## 测评依据

| 信源 | 四力 · 实践阶 | 素养指标 | 观察 | 同组做到 |
|---|---|---|---|---|
${evidence.map(e=>'| '+e.record+' | '+e.force+' | '+e.indicator+' '+tags[e.indicator]+' | '+e.status+' | '+e.yes+' / '+e.n+' |').join('\n')}

同组 ${a.n} 人，中间一半的稳定等级为 L${a.low}–L${a.high}。云朵17 的稳定等级为 L${a.value}，${a.where}。

关联维度　${d.related.map(ref).join(' · ')}　/　[[能力雷达]]`);
 }
 const cite=w=>pages.filter(p=>p.level===2&&p.md.includes(sourceLink(w))).map(p=>'['+p.name+'](../../../../_wiki/concepts/'+encodeURIComponent(p.name)+'.md)').join(' · ');
 for(const x of weeks){
  const row=child.rows.find(r=>r.week===x.w);
  add(3,x.id,sourceName(x.w),{grade:6,term:'上学期',course:'云上邮局',week:x.w,record:x.id,condition:x.mode,events:row?.events||[],designated:!!row},
  `# ${x.work}

${x.id} · 第 ${x.w} 周 · ${x.title} · ${x.mode} · ${row?'指定观察':'自由创作'}

## 当时的问题

${x.hook}

## 作品与过程

${x.trace}

## 本人回看

${x.voice?'> '+x.voice:'未留下本人说明。'}

## 关联维度

${cite(x.w)}

课程来自《云上邮局》第 ${x.w} 周。学生行为与作品均为模拟记录。`);
 }
 const d=comparison();
 add(3,'H',sourceName('H'),{grade:6,term:'上学期',course:'云上邮局',protocol:d.protocol,designated:false,checks:d.me},
 `# 八次交接副本

补充模拟 · 与学期记录分开 · 不计入稳定等级

| 情境 | 查出遗漏 | 初版通过 | 停顿后复试 |
|---|---|---|---|
${sample.map(r=>'| '+r.title+' | '+(r.review?'是':'否')+' | '+(r.published?'是':'否')+' | '+(r.change||'无需复试')+' |').join('\n')}

八次里查出七处遗漏，交给别人用的第一版两次直接通过。余下六次，看到对方停下后独立改好五次。查错和交接的次数差为五，同一协议下 ${d.n} 名完整模拟样本中有 ${d.unusual} 名相差至少五次。两类任务的表达要求不同。

## 关联维度

${cite('H')}`);
 return pages;
}
