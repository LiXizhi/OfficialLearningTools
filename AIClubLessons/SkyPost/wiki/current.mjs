import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import {createAtlas} from './atlas.mjs';
import {observations} from './current-samples.mjs';
import {samples} from './chinese-now.mjs';
import {semesters} from './pages.mjs';

// A teacher's current judgement. The long archive is still available to
// inspect a source, but historical maxima are not inputs to this snapshot.
const overview={
 create:[3,'从玩家的不便里找到新玩法','给不同的想法同样的试用机会'],
 learn:[4,'把一次失败变成新的问题','隔几天仍能接着上次的疑问查下去'],
 solve:[4,'先找出会使方案失败的条件','比较几种可行办法的代价'],
 express:[3,'从对方的反应看出误解在哪里','第一次就给足对方需要的信息'],
 team:[3,'能与搭档商量分工、调整角色','约好出意外时谁先行动、谁收尾'],
 ai:[3,'用实测纠正 AI 的建议','分清已验证的结果和未经检验的承诺'],
 chinese:[3,'体会人物心情，写出传神的细节','读时分清事实和联想，写时补足前因'],
 math:[4,'从实际问题中理清数量关系','解释余数、端点和比较的基准'],
 english:[2,'用短句独立指路和问答','听全、说准动作发生的时间和条件'],
 science:[3,'用对照和新样本检验猜想','把结论限定在证据支持的范围内']
};
const field=(md,k)=>JSON.parse(md.split('---\n')[1].split(/\n(?=[a-z]+: )/).find(s=>s.startsWith(k+': ')).slice(k.length+2));
const header=props=>'---\n'+Object.entries(props).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n';
const updated='2027-06-30';
export function createCurrent(){
 const {files}=createAtlas();
 const current=files.filter(f=>!f.parent);
 const byId=new Map(current.map(f=>[f.id,f]));
 const top=current[0],axes=field(top.md,'radar'),scale=field(top.md,'scale');
 for(const [id,entry] of Object.entries({...samples,...observations})){
  const [name,task,links,body]=samples[id]?[entry[0],entry[1],['语文'],entry[2]]:entry;
  const folder=samples[id]?'语文观察':'跨学科观察';
  const f={id,name:id+'-'+name,level:3,path:semesters[11]+'/'+folder+'/'+id+'-'+name+'.md'};
  f.md=header({title:name,layer:3,type:'source',kind:'sample',record:id,grade:6,term:'下学期',synthetic:true})+
     '# '+name+'\n\n六年级下学期 · '+task+' · 模拟材料\n\n'+body+'\n\n关联　'+links.map(name=>'[['+name+']]').join('　')+'\n';
  byId.set(id,f);current.push(f);
 }
 const cite=(f,body)=>body.replace(/\[([^\]]+)\]\(([A-Z]+\d+)\)/g,(_,label,id)=>{
    const source=byId.get(id);
    if(!source||source.level!==3||!source.path.startsWith('_docs/六年级/'))throw Error('缺少当前证据 '+id);
    return '['+label+']('+posix.relative(posix.dirname(f.path),source.path).replaceAll(' ','%20')+')';
 });
 const radar=current.filter(f=>f.level===2).map(f=>{
   const [level]=overview[f.id];
   const note=readFileSync(new URL('./current-'+f.id+'.md',import.meta.url),'utf8').trim().replaceAll('\r\n','\n');
   const summary={};
   const opening=note.split('\n\n').slice(1,5);
   ['current','strength','gap','next'].forEach((key,i)=>{
     summary[key]=opening[i].replace(/^\*\*[^*]+\*\*\s*/,'').replace(/\[[^\]]+\]\([A-Z]+\d+\)/g,'').trim();
   });
   const props={title:f.name,stage:scale[level-1],stable:level,...summary,layer:2,type:'concept',updated,synthetic:true,grade:6,term:'下学期'};
   const body=note.replace('**六年级下学期 · 当前阶段**','**六年级下学期 · L'+level+' '+props.stage+'**');
   f.md=header(props)+cite(f,body)+'\n\n[[能力雷达]]　·　六年级下学期模拟评语\n';
   const axis=axes.find(a=>a.axis===f.name);
   return {axis:f.name,group:axis.group,file:axis.file,stable:level,peak:level};
 });
 const rows=current.filter(f=>f.level===2).map(f=>{
   const [level,good,focus]=overview[f.id];
   return '|[['+f.name+']]|L'+level+' '+scale[level-1]+'|'+good+'|'+focus+'|';
 });
 top.md=header({title:'能力雷达',layer:1,type:'index',updated,synthetic:true,learner:'云朵17',grade:6,term:'2027 春',play:6,works:48,scale,radar})+
 '# 云朵17 的能力雷达\n\n**他善于从意外中找原因，也能把学到的办法用到新问题上。** 最突出的是自主学习、解决问题和数学应用。英语能独立完成简单交流，时间和条件还容易漏掉。\n\n![当前表现](assets/radar.svg)\n\n'+
 '## 十项能力一览\n\n|维度|阶段|长处|当前重点|\n|---|---|---|---|\n'+rows.join('\n')+
 '\n\n## 一起看这十项能力\n\n'+
 cite(top,'他很会在事情发生以后发现哪里不对。[[自主学习]]中，他会重开副本排查原因。[[沟通表达]]中，他能根据同伴的误解改准一句话。两件事背后都有同一个长处，他愿意根据实际结果改变自己的想法。[家庭探索](S3) [同伴试读](C3)\n\n我最想留给他的是行动前想一想的机会。交作品前，先猜第一次来的人会在哪儿停下来。听完建议，先想什么情况会让它失效。这样，他善于发现问题的本领就能用在第一稿里。[作品试用](P47) [AI 建议](S8)')+
 '\n\n## 阶段说明\n\n'+scale.map((v,i)=>'L'+(i+1)+' '+v).join(' · ')+'\n\n六年级下学期 · 模拟档案。阶段描述孩子目前能独立做到什么，依据课程、作品与家庭探索作出模拟判断。年级只标明观察时间，暂无真实常模或同龄排名。\n';
 return {files:current};
}
