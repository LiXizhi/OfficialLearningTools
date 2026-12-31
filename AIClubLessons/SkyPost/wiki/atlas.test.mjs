import {test} from 'node:test';
import assert from 'node:assert/strict';
import {posix} from 'node:path';
import {readAtlas,atlasRatings} from './atlas-markdown.mjs';
import {classify} from './knowledge.mjs';
import {createAtlas} from './atlas.mjs';
import {createLongitudinal} from './longitudinal.mjs';

const {files,knowledge,marks}=createAtlas();
const byId=new Map(files.map(f=>[f.id,f]));
test('large graph keeps the original ten main notes, portfolio and radar',()=>{
 assert.equal(byId.size,files.length);
 assert.equal(files.filter(f=>f.level===2&&!f.parent).length,10);
 assert.equal(files.filter(f=>f.parent).length,34);
 assert.equal(files.filter(f=>f.md.includes('kind: "lesson"')).length,192);
 assert.equal(files.filter(f=>f.md.includes('kind: "work"')).length,48);
 assert.deepEqual(marks,createLongitudinal().marks);
 assert.ok(knowledge.english.nodes.filter(n=>n.kind==='单词'&&n.status===0).length>=1000);
 for(const id of ['math','chinese','science'])assert.ok(knowledge[id].nodes.filter(n=>n.kind==='知识点').length>300);
});
test('each concept is in precisely one sheet, with status derived from recorded observations',()=>{
 for(const [subject,g] of Object.entries(knowledge)){
  const home=byId.get(subject);
  assert.equal(new Set(g.nodes.map(n=>n.key)).size,g.nodes.length);
  assert.equal(new Set(g.nodes.map(n=>n.label.toLowerCase())).size,g.nodes.length);
  const rows=new Map();
  for(const c of g.chapters){
    const f=byId.get(c.id);
    assert.ok(home.md.includes(posix.basename(f.path)));
    const refs=new Set(Array.from(f.md.matchAll(/^\[([A-Z0-9]+)\]: /gm),m=>m[1]));
    const [outline,evidence]=f.md.split('## 逐项依据');
    const states=new Map();
    for(const section of outline.split('### ').slice(1)){
      const [header,...lines]=section.split('\n'),state=header.split(' · ')[1];
      for(const line of lines.filter(line=>line.startsWith('- **'))){
        for(const label of line.split('**　')[1].split('、'))states.set(label,state);
      }
    }
    for(const line of evidence.split('\n').filter(x=>x.startsWith('| ')&&!x.startsWith('| 条目 |'))){
      const [,label,items]=line.split('|').map(v=>v.trim());
      assert.ok(!rows.has(label));
      rows.set(label,{state:states.get(label),domain:c.domain,items});
      for(const [,id] of items.matchAll(/\[([A-Z0-9]+)\]/g))assert.ok(refs.has(id));
    }
  }
  assert.equal(rows.size,g.nodes.length);
  for(const n of g.nodes){
   const row=rows.get(n.label);
   assert.equal(row.state,g.states[n.status]);
   assert.equal(row.domain,n.domain);
   const samples=n.samples.map(i=>g.events[i]);
   assert.equal(classify(samples),n.status);
   for(const e of samples){
    assert.ok(row.items.includes(g.signs[e.sign]+'['+e.id+']'));
    const src=byId.get(e.id);
    assert.equal(src.level,3);
    if(src.md.includes('kind: "practice"'))assert.ok(src.md.includes(n.label));
   }
   for(const c of n.cross||[])assert.ok(knowledge[c.subject].nodes.some(x=>x.key===c.key&&x.label===c.label));
  }
  for(const [, ...keys] of g.paths)for(const key of keys)assert.ok(g.nodes.some(n=>n.key===key));
 }
});
test('relative links, reference definitions and wiki words survive offline export',()=>{
 const paths=new Set(files.map(f=>f.path));
 assert.equal(paths.size,files.length);
 for(const f of files){
   for(const [,uri] of f.md.matchAll(/(?:\]\(|^\[[A-Z0-9]+\]: )([^)\n]+\.md)/gm)){
    const name=posix.join(posix.dirname(f.path),decodeURIComponent(uri));
    assert.ok(paths.has(name),name);
   }
   for(const [,name] of f.md.matchAll(/\[\[([^\]]+)\]\]/g))assert.ok(files.some(p=>p.name===name),name);
 }
});
test('the four subject notes and 34 chapters reproduce every preview node without embedded graph data',()=>{
 const views=readAtlas(files);
 assert.equal(Object.keys(views).length,38);
 for(const [subject,g] of Object.entries(knowledge)){
  for(const {id,domain} of [{id:subject},...g.chapters]){
   const view=views[id];
   const expected=domain?g.nodes.filter(n=>n.domain===domain):g.chapters.flatMap(c=>g.nodes.filter(n=>n.domain===c.domain));
   assert.equal(view.nodes.length,expected.length);
   assert.deepEqual(view.paths,g.paths);
   assert.deepEqual(view.chapters,g.chapters);
   for(const [i,n] of view.nodes.entries()){
     const ref=expected[i];
     for(const key of ['key','kind','topic','domain','label','status','note'])assert.equal(n[key],ref[key]);
     assert.deepEqual(n.cross,ref.cross||[]);
     assert.deepEqual(n.samples.map(j=>view.events[j]),ref.samples.map(j=>{
      const {id,text,sign}=g.events[j];return {id,text,sign};
     }));
   }
  }
 }
});
test('the 107 Chinese words awaiting practice have a contiguous source section in preview order',()=>{
 const f=byId.get('chinese-01');
 const section=f.md.split('### 字词 · 待巩固 · 107 项')[1].split('### ')[0];
 const terms=section.trim().split('\n').flatMap(line=>line.split('**　')[1].split('、'));
 assert.equal(terms.length,107);
 assert.deepEqual(terms.slice(0,6),['妈妈','哥哥','邻居','同学','门口','回家']);
 assert.deepEqual(terms,readAtlas(files).chinese.nodes.filter(n=>n.kind==='字词'&&n.status===1).map(n=>n.label));
 // Controlled edit to the Markdown alone must change the reconstructed preview.
 const changed={...f,md:f.md.replaceAll('妈妈','妈妈（校验）')};
 const updated=readAtlas(files.map(x=>x===f?changed:x)).chinese;
 assert.ok(updated.nodes.some(n=>n.label==='妈妈（校验）'));
});
test('the index stays succinct and resolves chapters by relative path regardless of file order',()=>{
 const graphs=readAtlas([...files].reverse());
 for(const [id,g] of Object.entries(knowledge)){
  const f=byId.get(id);
  assert.ok(f.md.length<1800&&!f.md.includes('## 完整条目清单')&&!f.md.includes('## 逐项依据'));
  for(const c of g.chapters)assert.ok(f.md.includes(posix.relative(posix.dirname(f.path),byId.get(c.id).path)));
  const graph=graphs[id];
  for(const n of graph.nodes)assert.ok(byId.get(n.file).md.includes(n.sourceLine));
 }
 assert.ok(!byId.get('chinese').md.includes('妈妈'));
 assert.match(graphs['chinese-01'].memo,/妈妈/);
 assert.throws(()=>readAtlas(files.filter(f=>f.id!=='chinese-01')),/分册链接/);
});
test('work-only radar observations can be reconstructed from Markdown',()=>{
 const meta=f=>Object.fromEntries(f.md.split('---\n')[1].trim().split(/\n(?=[a-z]+: )/).map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
 assert.deepEqual(atlasRatings(files,meta).marks,marks);
});
