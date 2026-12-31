import {wordHistory,readingNotes} from './language-memory.mjs';
import {appendAtlasMarkdown} from './atlas-markdown.mjs';
import {posix} from 'node:path';
import {inventory} from './atlas-data.mjs';
import {createLongitudinal} from './longitudinal.mjs';
import {classify} from './knowledge.mjs';
import {semesters,terms} from './pages.mjs';

// The large demo keeps the small portfolio verbatim. The synthetic extra
// observations are a separate ledger. They never alter project ratings.
const profiles={
 english:{
   code:'E',headline:'能独立写清去哪里、拿什么、几点出发。遇到“等到什么事发生”，他第一次在夜班游戏里写对，换个故事还要再看。',
   tasks:['看图补上站牌或对话','不看词卡改写另一张任务单','在新地图给搭档写英文说明'],
   next:'两班车同时进站。一班等两分钟，另一班要等全员到齐。他愿意亲自给司机写两张牌吗？',
   example:'同样的读音，写“等候”时很熟练，写“重量”时却把秤旁的 weight 写成了 wait。',
   roots:['wait','weight','duration','event'],featured:'weight',
   groups:['人物与生活','饮食与居家','校园与表达','自然与生命','运动与活动','时间与数量','空间与交通','信息与创造','交往与语言','阅读与探索','句型与语法']
 },
 math:{
   code:'M',headline:'会先排除走不通的路线，再比较距离。最容易漏掉的是最后一箱货、恰好交班的那一刻，以及百分数里作为整体的那个量。',
   tasks:['在方格图上还原数量关系','自己列式或画图验证','换数据和限制条件重新求解'],
   next:'货仓每车装 4 箱，先给他 16 箱，再悄悄多送来 1 箱。看他会把哪一辆车再开回来。',
   example:'两次遇到装不满的最后一车，他都先报了整车数。分得尽的题做对过，不能据此推断会处理余数。',
   roots:['divide','ceil','boundary','percent'],featured:'ceil'
 },
 chinese:{
   code:'C',headline:'写故事时，他知道哪句话要藏到最后。写给陌生人用的规则，最容易漏掉的是谁在什么情况下先行动。',
   tasks:['在共读片段中辨认和解释','独立写入新句或重新讲述','换读者修改自己的表达'],
   next:'他想看陌生人自己玩。让同一张船票遇到开航和停航两种情况，先看他怎么改告示。谜题入口留给他自己决定，不急着替他补全。',
   example:'五年级的路牌缺失曾被误判。两个存档说明他是在留谜底。六年级夜班里省掉主语才真正妨碍了接班。',
   roots:['audience','puzzle','who','trigger'],featured:'who',
   paths:[['讲故事','action','mood','hint'],['给玩家','audience','puzzle','rewrite'],['交接班','who','trigger','handover'],['写清楚','order','unit','check']],
   anchors:[
    ['action','动作分解','+P07 +P26','门环摆动让伙伴猜到有人来了。后来用两次回头代替直接写害怕。'],
    ['mood','动作代替情绪词','+P26','用停顿与回头表现紧张，还需换一个人物试试。'],
    ['hint','伏笔与后文','+P25','片头的空伞位和结尾归还的伞呼应。'],
    ['audience','区分读者','+P36 +P40','对普通玩家、挑战玩家和赶船的人分别给出不同信息。'],
    ['puzzle','区分提示和谜底','+P36','缺路牌是孩子有意保留的谜底，两个存档推翻了原来的判断。'],
    ['rewrite','按反馈改写','+P24 +P36 +F06','从补上成熟样果到补出听不到的主语，他会根据误解修改。'],
    ['who','动作执行者','!P47 +F06','录音靠手势指主塔。关掉声音后才把主塔、副塔分别写进两句话。修改前后同属一个作品，只计一次。'],
    ['trigger','起始条件','+P16 !P41 +P47','第三盏灯和灯灭都能触发动作。岔路条件却需要现场补讲。'],
    ['handover','写出交接条件','!P44 +P45 +P48','双塔漏灯后曾经都不动。后来能把交接规则改成由还亮着的塔接管。'],
    ['order','操作步骤','+P24 +P41','能给采摘和飞行排步骤。先后顺序清楚，分支仍会遗漏。'],
    ['unit','数字与单位一致','!P47','三格被看成三个座位，口头说出三拍后才消除歧义。'],
    ['check','读者独立试用','+P24 +F06','收起讲解或关掉语音，观察另一人能否独立完成。']
   ]
 },
 science:{
   code:'S',headline:'他最可靠的习惯是把刚拆掉的墙放回去，看现象能不能重现。换成同时改变箱数和货量的试航，他还会过早下结论。',
   tasks:['从场景中辨认现象或提出预测','用观察记录说明依据','换装置或条件复核解释'],
   next:'请他再玩一次货船，保留同一批货，允许更换箱子。先听他的预测，再看他自己会固定哪些条件。',
   example:'他已经能在风旗和分拣机里主动排除干扰，但遇到货船又同时改变了两项。保留这个例外，下一次才知道该观察什么。',
   roots:['change','keep','example','model'],featured:'keep',
   paths:[['做对照','change','keep','cause'],['查反例','test','example','limit'],['看现象','light','shadow','model'],['留记录','table','time','again']],
   anchors:[
    ['change','改变一个因素','+P10 +P29','隧道只拆一格，风旗只拆墙再复原。两件作品都有主动改变一个因素的记录。'],
    ['keep','固定其他条件','!F02 +P29 +P44 !F06','墙和分拣箱两次都做到了。后来试航同时换了箱数和货量，因此暂时回到待巩固。'],
    ['cause','相关与因果','!F02 !F06','手电和纸板一起移动，箱数和货量一起变化，都不能单独确认原因。'],
    ['test','选择对照组','!P21 +P29 +P44','从别人提醒他换一颗种子，到自己选择不同地址、相同颜色的信。'],
    ['example','反例修正','!P21 +P44','小红种子是经同桌提醒才加入的。到分拣信件时，他自己找到了能推翻原来解释的样本。'],
    ['limit','结论适用范围','+F04','他只画窗边纸旗实际的朝向，没有把游戏里的结论直接套过来。'],
    ['light','遮挡成影','+P05 +P13','在剪影和展台中都用遮挡保留形状线索。'],
    ['shadow','物距与影长','!F02','两处位置一起变动，只能观察到影子变大。'],
    ['model','区分模型和实物','+F04','模拟世界和窗边实物要分别观察。'],
    ['table','绘制观察表','+P29 +P39','风旗和水位都留下了可比的记录。'],
    ['time','标注观察时间','!P39','发现旧潮位表后才补上日期，另一份仍没核实。'],
    ['again','重复试验','+P10 +P29 +P44','重新放回原物，或用未见样本重试，验证是否重现。']
   ]
 }
};
const extraDomains={
 english:['校园与表达','空间与交通','空间与交通','饮食与居家','时间与数量','自然与生命','自然与生命','交往与语言','句型与语法'],
 math:['数的认识与运算','图形与空间','测量与几何量','小数与分数','数据与决策']
};
const pad=n=>String(n).padStart(2,'0');
const rel=(from,to,label)=>'['+label+']('+posix.relative(posix.dirname(from),to.path).replaceAll(' ','%20')+')';
const header=props=>'---\n'+Object.entries(props).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n';
const counts=nodes=>[0,1,2,3].map(i=>nodes.filter(n=>n.status===i).length);
const table=(label,rows)=>'| '+label+' | 条目 | 已掌握 | 待巩固 | 需提示 | 仅接触 |\n|---|---|---|---|---|---|\n'+rows.map(([title,ns])=>'| '+title+' | '+ns.length+' | '+counts(ns).join(' | ')+' |').join('\n');
// Deterministic fictional activity sequences. State is calculated from the
// observations, never from the learner's grade or from the radar.
function draw(seed){
 let h=13;
 for(const c of seed)h=(Math.imul(h,31)+c.codePointAt(0))>>>0;
 return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};
}
function source(file,key){
 return file.md.match(/^project: "([^"]+)"/m)?.[1]||key;
}
function topicForAnchor(subject,key){
 if(subject==='science')return ['light','shadow'].includes(key)?'光声热电':'探究与证据';
 return ['action','mood','hint'].includes(key)?'叙事与创作':'实用写作与交流';
}
export function createAtlas(){
 const {files,marks,knowledge}=createLongitudinal(),byId=new Map(files.map(f=>[f.id,f]));
 const base=knowledge.english;
 const atlas={},extraFiles=[],sheets=[];
 for(const [subject,profile] of Object.entries(profiles)){
  const main=byId.get(subject),small=knowledge[subject];
  const {states,signs}=base;
  const events=[],nodes=[],ledger=new Map();
  const add=(id,sign,text,project=source(byId.get(id),id))=>events.push({id,sign,text,project})-1;
  const append=(key,label,kind,domain,topic,note,samples)=>{
   nodes.push({key,label,kind,domain,topic,note,samples,status:classify(samples.map(j=>events[j]))});
  };
  if(small){
    const topics=[...new Set(small.nodes.map(n=>n.topic))];
    for(const {id,sign,text,project} of small.events)add(id,sign,text,project);
    for(const n of small.nodes)append(n.key,n.label,n.kind,extraDomains[subject][topics.indexOf(n.topic)],n.topic,n.note,n.samples);
  }else for(const [key,label,list,note] of profile.anchors){
    const samples=list.split(' ').map(t=>{
      const id=t.slice(1),sign=t[0],f=byId.get(id);
      const quote=f.md.split('\n').find(s=>s.startsWith('- [['+main.name+']]'));
      const text=quote?.split(' · ').slice(1).join(' · ')||f.md.split('\n').find(s=>s.startsWith('> '))?.slice(2)||note;
      f.md+='\n[['+main.name+']] · '+label+' · '+signs[sign]+'\n';
      return add(id,sign,text);
    });
    append(key,label,'知识点',topicForAnchor(subject,key),'作品中的关键观察',note,samples);
  }
  const seen=new Set(nodes.map(n=>n.label.toLowerCase()));
  const domains=[];
  for(const line of inventory[subject].trim().split('\n')){
    const [year,domain,topic,kind,...labels]=line.split(' ');
    if(!domains.includes(domain))domains.push(domain);
    for(const token of labels){
     const label=token.replaceAll('_',' ');
     if(seen.has(label.toLowerCase()))continue;
     seen.add(label.toLowerCase());
     const key=profile.code+String(nodes.length+1).padStart(4,'0');
     const rand=draw(subject+label);
     const start=(+year-1)*2;
     const first=start+Math.floor(rand()*Math.max(1,10-start));
     const last=first+1+Math.floor(rand()*(11-first));
     const pattern=rand();
     const trials=pattern<.73?['+','+']:pattern<.82?['!','+']:pattern<.88?['+','!']:pattern<.96?['~','!']:['~'];
     if(last-first>=2&&trials[0]==='+'&&rand()<.5)trials.unshift('!');
     const example=subject==='chinese'?wordHistory[label]:null;
     const samples=trials.map((sign,r)=>{
       const term=r===0?first:r===trials.length-1?last:first+1;
       const id='A'+profile.code+pad(term+1);
       const task=profile.tasks[r===trials.length-1&&r>0?(last%2?2:1):r];
       const text=example?.[id]||task+' · '+topic+' · '+label;
       if(!ledger.has(id))ledger.set(id,{term,lines:new Map()});
       const lines=ledger.get(id).lines,group=domain+' / '+topic+' · '+task+' · '+signs[sign];
       if(!lines.has(group))lines.set(group,[]);
       lines.get(group).push(example?.[id]?label+'（'+text+'）':label);
       return add(id,sign,text,id);
     });
     append(key,label,kind,domain,topic,example?.note||'',samples);
    }
  }
  // Place repeated topics together before emitting both the lists and evidence.
  const order=new Map([...new Set(nodes.map(n=>n.domain+'/'+n.topic))].map((t,i)=>[t,i]));
  nodes.sort((a,b)=>order.get(a.domain+'/'+a.topic)-order.get(b.domain+'/'+b.topic));
  const types=[...new Set(nodes.map(n=>n.kind))].reverse();
  if(subject==='english')types.reverse();
  const paths=[...(small?.paths||profile.paths)];
  if(subject==='english')paths[3]=['辨音','wait','weight','heavy'];
  const chapters=domains.map((domain,i)=>{
    const id=subject+'-'+pad(i+1),name=pad(i+1)+'-'+domain;
    const f={id,name,level:2,parent:subject,path:'_wiki/concepts/'+main.name+'/'+name+'.md'};
    sheets.push(f);
    return {id,domain};
  });
  for(const [id,{term,lines}] of ledger){
    const name=id+'-'+main.name+'练习摘录',grade=Math.floor(term/2)+1;
    const f={id,level:3,name,path:semesters[term]+'/学科练习/'+name+'.md'};
    f.md=header({title:name,type:'source',layer:3,kind:'practice',grade,term:terms[term%2],subject:main.name,record:id,synthetic:true})+
     '# '+main.name+'练习摘录\n\n'+semesters[term].split('/').slice(1).join(' · ')+' · '+(term%2?'家庭探索':'校内活动')+' · 批量模拟\n\n'+
     '汇总本学期多次短练习，每个条目保留一次观察。独立指无提示用对，遇阻指未完成或需要帮助，见过仅表示材料中出现。这里没有逐题原文，不参与雷达评级。\n\n返回 '+rel(f.path,main,main.name)+'\n\n'+
     [...lines].sort(([a],[b])=>a.localeCompare(b,'zh')).map(([group,items])=>'- **'+group+'**　'+items.join('、')).join('\n')+'\n';
    byId.set(id,f);extraFiles.push(f);
  }
  const find=key=>nodes.find(n=>n.key===key);
  for(const {id,domain} of chapters){
    const f=sheets.find(s=>s.id===id),list=nodes.filter(n=>n.domain===domain);
    const sections=[...new Set(list.map(n=>n.topic))];
    f.md=header({title:domain,type:'topic',layer:2,subject:main.name,parent:subject,synthetic:true,counts:counts(list)})+'# '+domain+'\n\n'+
      '返回 '+rel(f.path,main,main.name)+' · '+list.length+' 项 · 六年模拟\n\n'+(subject==='chinese'?'**本册要点**　'+readingNotes[domain]+'\n\n':'')+table('主题',sections.map(t=>[t,list.filter(n=>n.topic===t)]))+'\n';
    byId.set(id,f);
  }
  const rule='两份不同作品或不同学期的练习中独立用对，且最近一次尝试成功，记为已掌握。只独立用对过一次或后来又遇阻，记为待巩固。只在帮助下尝试过或未完成，记为需提示。只在材料中出现，记为仅接触。同一作品的家庭续作合并。';
  const index=chapters.map(c=>'- '+rel(main.path,byId.get(c.id),c.domain)).join('\n');
  const original=main.md.split('\n---\n')[1];
  const field=k=>JSON.parse(main.md.split('---\n')[1].split(/\n(?=[a-z]+: )/).find(line=>line.startsWith(k+': ')).slice(k.length+2));
  const cite=(k,t)=>rel(main.path,byId.get(k),t);
  const memories=subject==='chinese'?[
   '**叙事**　他会让读者从动作里猜出心情。四年级，他把“他很怕”改成“走出两步，他又回了一次头”。'+cite('P26','看原稿'),
   '**容易误判的地方**　五年级他用两个存档证明，藏起路牌是给玩家留谜底。六年级关掉语音，他才发现自己一直用手指着主塔，纸条上漏了谁先动。'+cite('P36','谜题')+' · '+cite('F06','夜班'),
   '**能独立用的词**　“提前五分钟”，他把八点的集合钟拨到 7:55。“确认收到”，他写成“请亮两下灯，确认你收到了”。'+cite('AC10','时刻')+' · '+cite('AC12','灯号'),
   '**还会混淆的词**　他会用“如果……就……”写分支，却把“只有拿到船票，才能上船”改成“有票就一定能上船”。遇到停航的船，才补上“还得开航”。'+cite('AC12','看这次改写'),
   '**证据边界**　“交接”能口述，独立书写还没见到。“逐渐”只在共读中出现过。阅读短文时能找到人物和时间，串起经过还需提示。长篇阅读和听写证据不足。'
  ]:[profile.example];
  const intro=original.trim().split('\n\n')[1];
  const quote=original.slice(original.indexOf('> ')).split('## ')[0].trim();
  const foot=original.slice(original.lastIndexOf('## 判断依据'));
  main.md=header({title:main.name,type:'concept',layer:2,updated:field('updated'),synthetic:true,stable:field('stable'),peak:field('peak'),annual:field('annual'),featured:profile.featured})+
    '# '+main.name+'\n\n'+intro+'\n\n**'+profile.headline+'**\n\n'+memories.join('\n\n')+
    '\n\n## 知识图谱\n\n'+paths.map(([name,...keys])=>'- '+name+'　'+keys.map(k=>find(k).label).join(' → ')).join('\n')+
    '\n\n## 下次一起玩\n\n'+profile.next+'\n\n## 分册索引\n\n'+index+'\n\n'+quote+'\n\n'+foot;
  atlas[subject]={subject,nodes,events,paths,chapters,types,states,signs,rule,headline:profile.headline,next:profile.next,example:profile.example,featured:profile.featured,roots:profile.roots};
 }
 // Connect specific concepts across subjects. The Markdown links point at
 // the owning chapter so they keep working outside the HTML reader.
 const links=[
  ['等待与触发','english:duration','english:event','math:timeline','chinese:trigger','science:定时与事件'],
  ['装载与称重','english:weight','math:gross','chinese:重量','science:keep'],
  ['调度与交接','english:clock','math:boundary','chinese:handover','science:状态切换'],
  ['方位表达','english:direction','math:orient','chinese:口头指路','science:选择参照物'],
  ['风力观察','english:wind','math:table','chinese:风力','science:风力等级'],
  ['光与影','english:shadow','math:measure','chinese:影子','science:shadow'],
  ['航线选择','english:route','math:filter','chinese:按地图找路线','science:装载量与吃水'],
  ['样本与结论','english:seed','math:fraction','chinese:文本证据','science:example'],
  ['货仓调车','math:ceil','english:box','chinese:运输','science:负载测试'],
  ['谁来执行','chinese:who','english:commands','science:自动反馈'],
 ];
 for(const [topic,...refs] of links){
  const group=refs.map(r=>{
   const [subject,k]=r.split(':'),g=atlas[subject];
   const node=g.nodes.find(n=>n.key===k||n.label===k);
   if(!node)throw Error('缺少关联 '+r);
   const chapter=byId.get(g.chapters.find(c=>c.domain===node.domain).id);
   return {subject,node,chapter};
  });
  for(const {subject,node,chapter} of group){
   const others=group.filter(v=>v.subject!==subject);
   node.cross=others.map(v=>({subject:v.subject,key:v.node.key,label:v.node.label}));
   chapter.md+='\n跨学科 · '+topic+'　'+node.label+' → '+others.map(v=>rel(chapter.path,v.chapter,byId.get(v.subject).name+' · '+v.node.label)).join('　')+'\n';
  }
 }
 for(const g of Object.values(atlas)){
   for(const chapter of g.chapters)appendAtlasMarkdown(g,byId.get(chapter.id),k=>byId.get(k),chapter);
 }
 const top=files[0];
 top.md+='\n## 学科掌握标准\n\n'+atlas.chinese.rule+' 学科练习为模拟数据，仅描述留下记录的条目。\n';
 top.md=top.md.replace('## 六项综合能力与四门学科应用','## 四科知识图谱\n\n'+Object.entries(atlas).map(([k,g])=>'- '+rel(top.path,byId.get(k),byId.get(k).name)+'　'+g.types.map(t=>t+' '+g.nodes.filter(n=>n.kind===t).length).join(' · ')).join('\n')+'\n\n学科图谱补入了 '+extraFiles.length+' 份模拟练习汇总。它们只用于知识点观察，未改变作品雷达。\n\n## 六项综合能力与四门学科应用');
 return {files:[...files.slice(0,11),...sheets,...files.slice(11),...extraFiles],marks,knowledge:atlas};
}
