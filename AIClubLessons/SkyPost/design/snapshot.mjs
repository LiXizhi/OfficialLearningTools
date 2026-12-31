import {posix} from 'node:path';
import {readFileSync} from 'node:fs';
import {createCurrent} from '../wiki/current.mjs';
import {replay,judge,versionKey} from './replay.mjs';
const course=JSON.parse(readFileSync(new URL('./Course.json',import.meta.url),'utf8'));
const meta=f=>Object.fromEntries(f.md.split('---\n')[1].trim().split('\n').map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
const header=data=>'---\n'+Object.entries(data).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n';
const samples=[
 {task:'E03',id:'M03',workRoot:'moon-door',at:'2027-03-17T15:30:00+08:00',events:[
  ['self','本人独立输入','Open the gate.','门牌 v1'],
  ['script','按纸条立刻开门','第一拍开门，第三声铃尚未响完','首次回放'],
  ['self','重写纸条','Open the gate after the third bell.','门牌 v2'],
  ['script','换新值班角色按纸条执行','第三声铃后开门','复试回放']
 ],counter:'初稿只有动作。会修正不代表第一次就能交代清楚。'},
 {task:'E11',id:'M11',workRoot:'moon-stage',at:'2027-05-12T15:30:00+08:00',events:[
  ['self','读 Keep the stage dark until the drum stops. 后先关灯','第二拍亮灯，此时仍有鼓声','舞台 v1'],
  ['script','回放灯光与鼓声','只重现现象，未给出翻译或时点','首次回放'],
  ['self','重读原卡，将固定第二拍改成鼓停后亮灯','未看范例或翻译','舞台 v2'],
  ['script','按新规则重放','敲鼓三拍和五拍均在停止后亮灯','复试回放']
 ],counter:'能读后自改，尚未证明首次听到口头指令也能完整执行。'}
];
export function snapshot(){
 const state=createCurrent(),{files}=state,top=files[0],en=files.find(x=>x.id==='english');
 const attempts=[];
 const link=[];
 for(const [i,s] of samples.entries()){
   const task=course.sessions.find(t=>t.id===s.task);
   const name=s.id+'-'+task.title,path='_docs/六年级/下学期/月光游园会/'+name+'.md';
   const events=s.events.map(([actor,action,result,artifact],k)=>({id:s.id+'.'+(k+1),actor,action,result,artifact}));
   const row={task:s.task,key:versionKey,actor:events[2].actor,first:[true,false],retry:[true,true],edit:events[0].result!==events[2].result,replayed:events[3].actor==='script'};
   attempts.push(row);
   const obs={axis:'英语',strand:task.subject.strand,checks:{first:row.first,retry:row.retry},events:events.map(x=>x.id),level:judge(row)?.level,reason:'本人在自然反馈后独立改动并复验',counter:s.counter,missing:['独立的陌生情境迁移']};
   const data={title:name,type:'source',kind:'sample',grade:6,term:'下学期',layer:3,synthetic:true,id:s.id,schema:course.schema,task:s.task,week:task.w,workRoot:s.workRoot,revision:'v2',at:s.at,place:'school',client:'web',mode:'solo-script',opportunity:'designated',help:'natural',events,reflection:null,star:null,observations:[obs],judgeVersion:'EN-time-v1',research:false};
   const md=header(data)+'# '+task.title+'\n\n六年级下学期 · 模拟补充观察 · 固定角色版 · 不计入原学期课时\n\n## 课程原卡 · 第 '+task.w+' 周\n\n'+task.hook+' '+task.play+' '+task.variant+'\n\n英语观察　'+task.subject.checks.join('，')+'。\n\n## 过程与作品版本\n\n'+events.map(e=>'- '+e.id+'　'+(e.actor==='self'?'本人':'固定角色')+' · '+e.artifact+'　'+e.action+'。'+e.result).join('\n')+
    '\n\n以上为模拟文本留样，无真实世界文件。没有本人反思或自选星标。\n\n## 观察\n\n[[英语]] · '+obs.strand+'。'+obs.reason+'。'+s.counter+' 角色执行不计真人协作。\n';
   files.push({id:s.id,name,path,level:3,md});
   link.push('['+task.title+']('+posix.relative(posix.dirname(en.path),path)+')');
 }
 const {pack,scope,level,summary}=replay('both',attempts);
 if(level!==3)throw Error('观测发生变化，请复核模拟文案');
 const {a,b,pair,version}=pack;
 const next='先听完或读完整句，再决定什么时候行动。换成陌生的口头委托时，尤其留意第一次反应。';
 const strength='能独立使用短指令，也能回看动作的结果，自己补出或重新理解时间条件。';
 const gap='第一次接触时容易抓住动作就开始。书面修订已有把握，口头一次听全和独立拼写还不稳定。';
 const norm={version,scope,group:'五六年级文字版 · 两次首试都漏时点且独立复试',n:pair.n,q25:pair.q25,q75:pair.q75};
 const props={...meta(en),stage:'改进',stable:level,current:summary,strength,gap,next,scope,norm:{...norm,expression:a,reading:b}};
 const old=en.md.split('\n---\n')[1];
 const evidence=' '+link.join(' ');
 const body='# 云朵17 的英语评语\n\n**六年级下学期 · L3 改进**　'+summary+' 此阶段限于短指令的读写。\n\n**长处**　'+strength+evidence+'\n\n**短处**　'+gap+' '+old.match(/\[听读\].+/)[0]+'\n\n**当前重点**　'+next+evidence+'\n\n## 一、'+old.split('## 一、')[1];
 en.md=header(props)+body.replace('因此我会保留他这次改写的亮点，同时把整体阶段放在能独立使用短句的位置。','遇到 after 和 until，已经有了自己修改后表达或执行正确的证据。这个进步暂时限于书面短指令。'+evidence).replace('## 六、怎样陪他练习','**同条件参照 · 模拟。** 在五六年级文字版、固定角色、首试漏时间且独立复试的孩子中，表达任务有 '+a.yes+'/'+a.n+' 人自行改准，理解任务有 '+b.yes+'/'+b.n+' 人。两次首试的整体达成率都不足四分之一，先检查情境提示是否容易误导。值得肯定的是他能自行修正。这里无法据此判断整体听力。'+evidence+'\n\n## 六、怎样陪他练习');
 const head=meta(top),axis=head.radar.find(x=>x.axis==='英语');
 Object.assign(axis,{stable:level,peak:level,scope,norm});
 const first=top.md.split('\n---\n')[1].trim()
  .replace('英语能独立完成简单交流，时间和条件还容易漏掉。','英语短指令读写能根据反馈改进，首次听全条件还不稳定。')
  .replace(/\|\[\[英语\]\].+/, '|[[英语]]|L3 改进|能自己修正短指令中的时间条件|听完整句再行动|')
  .replace('## 阶段说明','## 英语短指令 · 模拟参照\n\n[[英语]] 在这对任务中的共同表现为 L3。与他一样两次首试都漏掉时点、都有独立复试记录的 '+pair.n+' 人中，中间一半的阶段区间为 L'+pair.q25+' 至 L'+pair.q75+'。仅限读写短指令。参照版本 '+version+'。\n\n## 阶段说明');
 top.md=header(head)+first+'\n';
 return state;
}
