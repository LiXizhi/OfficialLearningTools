import {posix} from 'node:path';

// Keep the short, authored summary first. Grouping the complete index by
// status makes a preview selection a contiguous, readable range of source.
export function appendAtlasMarkdown(g,file,lookup,chapter){
 const {events,states,signs,nodes,types}=g;
 const list=nodes.filter(n=>n.domain===chapter.domain);
 const refs=new Map(),body=[];
 const relative=f=>posix.relative(posix.dirname(file.path),f.path).replaceAll(' ','%20');
 body.push('## 完整条目清单\n\n'+list.length+' 项。下方按类别和掌握程度列全，逐项依据见文末。');
 for(const type of types)for(const [i,state] of states.entries()){
  const items=list.filter(n=>n.kind===type&&n.status===i);
  if(!items.length)continue;
  const groups=new Map();
  for(const n of items){
    const group=n.domain+' / '+n.topic;
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push(n.label);
  }
  body.push('### '+type+' · '+state+' · '+items.length+' 项\n\n'+[...groups].map(([topic,words])=>'- **'+topic+'**　'+words.join('、')).join('\n'));
 }
 body.push('## 逐项依据\n\n独立表示无提示用对，遇阻表示未完成或需要帮助，见过表示仅在材料中出现。练习摘录只保留练习结果，未模拟逐题原文。');
 const byTopic=new Map();
 for(const n of list){
  const group=n.domain+' / '+n.topic;
  if(!byTopic.has(group))byTopic.set(group,[]);
  const evidence=n.samples.map(j=>{
    const e=events[j];
    refs.set(e.id,relative(lookup(e.id)));
    return signs[e.sign]+'['+e.id+'] '+e.text;
  }).join('<br>');
  const cross=(n.cross||[]).map(c=>'['+lookup(c.subject).name+' · '+c.label+']('+relative(lookup(c.subject))+')').join(' ');
  byTopic.get(group).push('| '+[n.label,evidence,n.note||'—',cross||'—',n.key].join(' | ')+' |');
 }
 for(const [topic,rows] of byTopic)body.push('### '+topic+'\n\n| 条目 | 观察与来源 | 关键判断 | 跨学科 | 编号 |\n|---|---|---|---|---|\n'+rows.join('\n'));
 body.push([...refs].map(([id,url])=>'['+id+']: '+url).join('\n'));
 file.md=file.md.trimEnd()+'\n\n'+body.join('\n\n')+'\n';
}

// This exact, self-contained reader is shared by the offline H5 and tests.
// No parallel graph payload, numeric scores or status assignments in HTML.
export function readAtlas(files){
 const graphs={},names=new Map(files.filter(f=>!f.parent).map(f=>[f.name,f.id]));
 const titles=new Map(files.map(f=>[f.id,f.name]));
 for(const f of files.filter(v=>v.level===2&&v.md.includes('\n## 完整条目清单\n'))){
  const md=f.md,subject=f.parent||f.id;
  const states=['已掌握','待巩固','需提示','仅接触'],signs={'+':'独立','!':'遇阻','~':'见过'};
  const [,rest]=md.split('\n## 完整条目清单\n'),[outline,records]=rest.split('\n## 逐项依据\n');
  const grouped=new Map(),events=[],nodes=[],types=[],labels=new Map();
  const sections=outline.split('\n### ').slice(1);
  for(const section of sections){
    const [heading,...lines]=section.split('\n');
    const [kind,state,total]=heading.split(' · ');
    const status=states.indexOf(state);
    if(status<0)throw Error('未识别的状态 '+heading);
    if(!types.includes(kind))types.push(kind);
    const start=grouped.size;
    for(const line of lines){
      const match=line.match(/^- \*\*(.+?) \/ (.+?)\*\*　(.+)$/);
      if(!match)continue;
      const [,domain,topic,terms]=match;
      for(const label of terms.split('、')){
        if(grouped.has(label))throw Error('重复条目 '+label);
        grouped.set(label,{kind,status,domain,topic,heading:'### '+heading});
      }
    }
    if(grouped.size-start!==parseInt(total))throw Error('条目计数不符 '+heading);
  }
  for(const line of records.split('\n')){
    if(!line.startsWith('| ')||line.startsWith('| 条目 |'))continue;
    const [label,raw,note,links,key]=line.slice(2,-2).split(' | ');
    const info=grouped.get(label);
    if(!info||labels.has(label))throw Error('缺少匹配条目 '+label);
    const samples=raw.split('<br>').map(entry=>{
      const [,title,id,text]=entry.match(/^(独立|遇阻|见过)\[([A-Z0-9]+)\] (.+)$/);
      if(!titles.has(id))throw Error('未知记录 '+id);
      return events.push({sign:Object.keys(signs).find(k=>signs[k]===title),id,text})-1;
    });
    const cross=Array.from(links.matchAll(/\[([^\]]+?) · ([^\]]+)\]\([^)]+\)/g),m=>({subject:names.get(m[1]),label:m[2]}));
    nodes.push({...info,file:f.id,label,key,note:note==='—'?'':note,samples,cross,sourceLine:line});
    labels.set(label,key);
  }
  if(grouped.size!==nodes.length)throw Error('证据条目不完整 '+f.name);
  graphs[f.id]={subject,nodes,events,types,states,signs,labels,memo:md.match(/^\*\*本册要点\*\*　(.+)$/m)?.[1]};
 }
 // Resolve each Markdown index link relative to its own subject note.
 const rule=files.find(f=>f.level===1).md.split('\n## 学科掌握标准\n')[1].trim();
 const byPath=new Map(files.map(f=>[f.path,f]));
 for(const main of files.filter(f=>f.md.includes('\n## 分册索引\n'))){
  const subject=main.id,md=main.md;
  const chapters=[],nodes=[],labels=new Map(),events=[],types=[];
  const index=md.split('\n## 分册索引\n')[1].trim().split('\n\n')[0];
  for(const link of index.split('\n')){
   const match=link.match(/^- \[([^\]]+)\]\(([^)]+\.md)\)$/);
   if(!match)throw Error('无效的分册索引 '+link);
   const [,domain,relative]=match;
   const file=byPath.get(main.path.slice(0,main.path.lastIndexOf('/')+1)+decodeURIComponent(relative));
   const volume=graphs[file?.id];
   if(!volume||volume.subject!==subject)throw Error('分册链接无法解析 '+relative);
   chapters.push({domain,id:file.id});
   const offset=events.length;
   events.push(...volume.events);
   for(const type of volume.types)if(!types.includes(type))types.push(type);
   for(const n of volume.nodes){
    if(n.domain!==domain||labels.has(n.label))throw Error('条目归属不符 '+n.label);
    labels.set(n.label,n.key);
    nodes.push({...n,samples:n.samples.map(i=>offset+i)});
   }
  }
  const paths=md.split('\n## 知识图谱\n')[1].trim().split('\n\n')[0].split('\n').map(line=>{
   const [title,terms]=line.slice(2).split('　');
   return [title,...terms.split(' → ').map(label=>{
    if(!labels.has(label))throw Error('找不到知识点 '+label);
    return labels.get(label);
   })];
  });
  const next=md.split('\n## 下次一起玩\n')[1].trim().split('\n\n')[0];
  const featured=md.match(/^featured: "(.+)"$/m)[1];
  const common={paths,next,rule,chapters};
  for(const c of chapters)Object.assign(graphs[c.id],common);
  graphs[subject]={subject,nodes,events,types,states:graphs[chapters[0].id].states,signs:graphs[chapters[0].id].signs,featured,labels,...common};
 }
 for(const graph of Object.values(graphs))for(const n of graph.nodes)for(const ref of n.cross){
  ref.key=graphs[ref.subject].labels.get(ref.label);
  if(!ref.key)throw Error('未找到跨学科条目 '+ref.label);
 }
 return graphs;
}
// Rebuild the year strip and radar exclusively from the Markdown headers.
export function atlasRatings(files,metadata){
 const axes=metadata(files[0]).radar;
 const marks=[];
 for(const f of files.filter(f=>f.level===3)){
  const info=metadata(f);
  for(const o of info.observations||[]){
   if(!o.level)continue;
   const axis=axes.findIndex(a=>a.axis===o.axis);
   if(axis<0)throw Error('未识别的能力 '+o.axis);
   marks.push({axis,level:o.level,id:o.source||f.id,work:info.project,grade:info.grade});
  }
 }
 return {axes,marks};
}
