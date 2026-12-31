import {english,math} from './traces.mjs';
import {posix} from 'node:path';

const configs={
 english:{
  title:'英语',unit:'单词',types:['单词','句型'],
  groups:[
   ['动作与指令','go stop wait start turn look take pick return borrow find open'],
   ['方向与位置','left right back here behind under from to exit door gate bridge'],
   ['交通与场景','boat train hill lake light line key letter address box book umbrella plate hammer tool'],
   ['时间与条件','when if at for until today yesterday tomorrow last beat cancelled'],
   ['自然与天气','wind water rain seed apple leaf shell wet ripe'],
   ['特征与比较','big small red white green strong weak low high heavy weight too'],
   ['数量与其他','one two three six the no can label battery against backup power'],
   ['句型与搭配','commands object direction route position adjective plural clock duration event condition question passive']
  ],
  labels:{
   commands:'动词原形开头',object:'动词 + the + 名词',direction:'Go / Turn + 方向',route:'from … to …',position:'behind + 地标',adjective:'形容词 + 名词',
   plural:'数量 + 复数名词',clock:'at + 时刻',duration:'wait for + 时长',event:'wait until + 事件',condition:'If / When …, …',question:'Can I borrow …?',passive:'… is cancelled'
  },
  paths:[
   ['指路','left','direction','route'],
   ['等待','wait','duration','event'],
   ['借还','return','borrow','question'],
   ['报时','clock','when','condition']
  ],
  featured:'duration',
  notes:{
    wait:'在几件作品里都能独立写“等”。不能由此推出他会拼“重量”。',
    weight:'听见同音词就写成 wait。下次货站同时需要“等待区”和“称重区”，看他怎么区分。',
    exit:'抄写和辨认还会出错。请他在没箭头的地图上给进、出口各写一张牌。',
    address:'两次把双写 d 写成单写。补全后的正确拼写不计独立完成。',
    borrow:'会写归还，借入时仍把方向弄反。可让他轮换顾客和管理员。',
    cancelled:'只见过 AI 的整句，能否读懂或自己写仍未知。',
    route:'往返票属于同一作品。两年后的游船牌是第二件能独立表示起终点的作品。',
    duration:'能把“三拍”写成一段时间。换成等两分钟，看看他还会不会写出单位。',
    event:'在灯塔用对过一次。把下一班车改成等乘客到齐，看看他能否自己补出事件。',
    condition:'能听着提示补出 if 或 when。自己写时容易直接发命令，漏掉触发条件。',
    plural:'写过 two light，后来配餐和分信都独立写出了复数。这里只涉及规则变化。',
    clock:'会写几点开始。这个句式不能证明他会表达要持续多久。'
  }
 },
 math:{
  title:'数学',unit:'知识点',types:['知识点'],
  groups:[
   ['数与运算','match count zero add subtract multiply divide expression ceil check'],
   ['测量与空间','measure orient symmetry maximum area'],
   ['时间与调度','timeline elapsed overlap boundary buffer'],
   ['分数与比率','fraction equivalent percent rate'],
   ['数据与决策','sort table both budget filter gross optimal']
  ],
  labels:{match:'一一对应',count:'不重不漏地计数',zero:'零与空缺',add:'加法合并',subtract:'减法求差',multiply:'相同量相乘',divide:'平均分',expression:'乘加混合运算',ceil:'有余数时进一',check:'逆序复核',measure:'统一起点测长度',orient:'相对方向',symmetry:'两侧等距',maximum:'取最大值',area:'长方形面积',timeline:'时间轴标点',elapsed:'经过时间',overlap:'时间段的交集',boundary:'端点相接',buffer:'预留准备时间',fraction:'部分占整体',equivalent:'等值分数',percent:'分数化百分数',rate:'单位量',sort:'分类与排序',table:'按列读表',both:'同时满足多条件',budget:'上限与余量',filter:'先筛选再比较',gross:'净重与毛重',optimal:'验证最优方案'},
  paths:[
   ['调车','divide','ceil','optimal'],
   ['调度','elapsed','overlap','boundary'],
   ['节电','fraction','equivalent','percent'],
   ['载重','add','gross','expression']
  ],
  featured:'ceil',
  notes:{
   ceil:'能平分 8 份货，却两次漏掉最后一趟。17 ÷ 4 = 4 余 1，剩下的 1 箱也要占 1 车。换成 16、17、20 箱，观察他会不会只在有余数时加车。',
   divide:'两次都能分尽。需要几辆车还取决于最后一辆能不能不满载。',
   boundary:'能求两段共同持续多久，恰好首尾相接却多算了 1 分钟。交接点存在，共同占用时长是 0。',
   elapsed:'跨整点时会拆成两段算。时间够不够还要把准备工作算进去。',
   buffer:'候场时曾独立倒推，赶船时又漏掉买票的 3 分钟。能算时间差，换场景后仍要检查遗漏。',
   fraction:'能说明分母是哪个整体，分子是其中哪一部分。',
   equivalent:'4/6 和 2/3 指向同一占比，场次可以不同。他容易只比赢了几次。',
   percent:'知道省了 8 格里的 2 格。把绝对量 2 直接写成 2%，还要借图才能看出是 25%。',
   gross:'会把空箱计入总重。在另一件夜班作品中也能随箱数调整总重。',
   expression:'8 + 2 × 2 只在箱重中独立列过一次。换成两组车费还没有记录。',
   filter:'能先排除过不了的桥和停电的站点，再在可行路线中比较距离。',
   optimal:'两趟可行，不能推出全程耗电最少。还没看到他列全方案逐一比较。',
   area:'成图上的“24 平方格”来自图纸。走过边线不能证明会算面积。'
  }
 }
};

const states=['已掌握','待巩固','需提示','仅接触'];
const signs={'+':'独立','!':'遇阻','~':'见过'};
export function classify(samples){
 const active=samples.filter(t=>t.sign!=='~');
 const count=new Set(active.filter(t=>t.sign==='+').map(t=>t.project)).size;
 if(count>=2&&active.at(-1).sign==='+')return 0;
 return count?1:active.length?2:3;
}
export function makeKnowledge(records){
 const byId=new Map(records.map(f=>[f.id,f]));
 const result={};
 for(const [subject,list] of Object.entries({english,math})){
  const cfg=configs[subject];
  const events=list.map(([id,sign,keys,text])=>{
   const f=byId.get(id);
   const project=f.md.match(/^project: "(P\d+)"/m)[1];
   return {id,project,sign,keys:keys.split(' '),text};
  });
  const nodes=cfg.groups.flatMap(([topic,keys])=>keys.split(' ').map(key=>{
    const items=events.filter(e=>e.keys.includes(key));
    if(!items.length)throw Error('缺记录 '+key);
    const kind=subject==='english'&&cfg.labels[key]?'句型':cfg.unit;
    return {key,topic,kind,label:cfg.labels[key]||key,status:classify(items),note:cfg.notes[key]||'',samples:items.map(t=>events.indexOf(t))};
  }));
  const keys=new Set(nodes.map(n=>n.key));
  if(keys.size!==nodes.length||events.some(e=>e.keys.some(k=>!keys.has(k))))throw Error('知识点未对齐 '+subject);
  for(const id of new Set(events.map(t=>t.id))){
    const f=byId.get(id),local=events.filter(t=>t.id===id);
    f.md+='\n## [['+cfg.title+']] · 作品细节\n\n'+local.map(t=>'- '+signs[t.sign]+'　'+t.text).join('\n')+'\n';
  }
  result[subject]={rule,nodes,events,paths:cfg.paths,featured:cfg.featured,types:cfg.types,states,signs};
 }
 return result;
}

export function graphMarkdown(graph,path,byId,ids){
 const {nodes,events,states,paths,types}=graph;
 const label=k=>nodes.find(n=>n.key===k).label;
 const summary=types.map(type=>{
  const group=nodes.filter(n=>n.kind===type);
  return '**'+group.length+' 个'+type+'**　'+states.map((s,i)=>s+' '+group.filter(n=>n.status===i).length).join(' · ');
 }).join('\n\n');
 const sources=new Map();
 const link=id=>{
  ids.add(id);
  const url=posix.relative(posix.dirname(path),byId(id).path).replaceAll(' ','%20');
  sources.set(id,'['+id+']: '+url);
  return '['+id+']';
 };
 const rows=[];
 // Keep the plain Markdown compact. Only merge items with identical histories.
 for(const n of nodes){
  const history=n.samples.map(j=>events[j].id+events[j].sign).join(' ');
  const same=rows.find(r=>r.topic===n.topic&&history===r.history&&n.kind==='单词'&&!r.note&&!n.note);
  if(same)same.label+='、'+n.label;
  else rows.push({...n,history});
 }
 const groups=[...new Set(rows.map(r=>r.topic))];
 const tables=groups.map(g=>'### '+g+'\n\n| 知识点 | 状态 | 依据 |\n|---|---|---|\n'+rows.filter(n=>n.topic===g).map(n=>{
  const evidence=n.samples.map(j=>{const e=events[j];return graph.signs[e.sign]+link(e.id)}).join(' ');
  return '| '+n.label+' | '+states[n.status]+' | '+evidence+' |';
 }).join('\n')).join('\n\n');
 const insights=nodes.filter(n=>n.note).sort((a,b)=>Number(b.key===graph.featured)-Number(a.key===graph.featured)).map(n=>'- **'+n.label+'**　'+n.note).join('\n');
 return '## 知识图谱\n\n'+summary+'\n\n'+graph.rule+'\n\n'+paths.map(([name,...ks])=>'- '+name+'　'+ks.map(k=>label(k)+'（'+states[nodes.find(n=>n.key===k).status]+'）').join(' → ')).join('\n')+
  '\n\n### 关键观察\n\n'+insights+'\n\n'+tables+'\n\n'+[...sources.values()].sort().join('\n')+'\n\n';
}
export const rule='至少两件不同作品中独立用对，且最近一次尝试成功，记为已掌握。仅在一件作品用对或后来又遇阻，记为待巩固。需提示表示只有遇阻记录。仅接触表示只见过材料。校内和家里续作按同一作品计。只统计留有观察的条目，不能据此估算全部词汇量或课程覆盖率。';
