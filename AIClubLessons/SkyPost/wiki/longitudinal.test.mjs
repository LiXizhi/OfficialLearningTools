import test from 'node:test';
import assert from 'node:assert/strict';
import {posix} from 'node:path';
import {createLongitudinal,ladder} from './longitudinal.mjs';
import {skills} from '../course.mjs';
import {semesters} from './pages.mjs';
import {essence} from './essence.mjs';
import {subjects} from './subjects.mjs';
import {classify} from './knowledge.mjs';
const {files,marks,knowledge}=createLongitudinal();
const meta=f=>Object.fromEntries(f.md.split('---\n')[1].trim().split(/\n(?=[a-z]+: )/).map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
const dims=files.filter(f=>f.level===2);
const sources=files.filter(f=>f.level===3);
test('12 complete semesters with six competencies and four subjects in one index',()=>{
 assert.deepEqual(dims.map(f=>f.name),[...skills,'语文','数学','英语','科学']);
 assert.deepEqual(meta(files[0]).radar.map(a=>a.axis),dims.map(d=>d.name));
 assert.equal(files.length,258);
 assert.equal(new Set(files.map(f=>f.id)).size,258);
 assert.equal(new Set(files.map(f=>f.path)).size,258);
 for(const [i,s] of semesters.entries()){
  const rows=sources.filter(f=>f.path.startsWith(s+'/')).map(meta);
  const lessons=rows.filter(t=>t.kind==='lesson'),works=rows.filter(t=>t.kind==='work');
  assert.equal(lessons.length,i<12?16:0);assert.equal(works.length,i<12?4:0);
  assert.deepEqual(lessons.map(t=>t.record),works.flatMap(t=>t.lessons));
  for(const w of works)assert.equal(w.lessons.length,4);
 }
});
test('all citations resolve and each quote occurs in its authored project',()=>{
 for(const f of files){
  for(const [,name] of f.md.matchAll(/\[\[([^\]]+)\]\]/g))assert.ok(files.some(p=>p.name===name),name);
  for(const [,url] of f.md.matchAll(/\]\(([^)]+\.md)\)/g)){
    const path=posix.join(posix.dirname(f.path),decodeURIComponent(url));
    assert.ok(files.some(p=>p.path===path),path);
  }
 }
 for(const [i,f] of dims.entries()){
   const d=meta(f);
   assert.ok(files.find(g=>g.id===d.quote).md.includes(essence[i]?.line??subjects[i-skills.length].quote));
   assert.ok(d.sourceids.every(k=>files.some(g=>g.id===k)));
   assert.ok(d.proof.every(k=>d.sourceids.includes(k)));
 }
});
test('no zero for missing data and no upgrades based on duplicate projects',()=>{
 assert.deepEqual(meta(files[0]).radar.map(a=>a.stable),[4,4,4,3,3,4,3,4,2,4]);
 assert.equal(ladder(marks,5,2).stable,null);
 assert.equal(ladder(marks,4).peak,4);
 for(const [i,f] of dims.entries())for(let g=1;g<=6;g++){
    assert.equal(ladder([...marks,...marks],i,g).stable,meta(f).annual[g-1]);
    assert.equal(ladder(marks,i,g).stable,meta(files[0]).radar[i].history[g-1]);
 }
});
test('class and home can support multiple dimensions but count as one project',()=>{
 const extras=sources.filter(f=>meta(f).kind==='play');
 assert.deepEqual(extras.map(f=>meta(f).grade),[1,2,3,4,5,6]);
 for(const f of extras){
   const t=meta(f);
   const work=sources.find(g=>g.id===t.project);
   assert.equal(meta(work).kind,'work');
   assert.ok(work.md.includes(f.name+'.md')&&f.md.includes(work.name+'.md'));
   for(const o of t.observations){
     const i=dims.findIndex(d=>d.name===o.axis);
     const m=marks.find(m=>m.id===f.id&&m.axis===i);
     assert.equal(m?.level,o.level??undefined);
     if(m)assert.equal(m.work,t.project);
   }
 }
 const seen=marks.filter(m=>m.work==='P47');
 assert.equal(ladder(seen,8).stable,null);
 assert.equal(ladder(seen,8).peak,3);
 assert.equal(ladder(marks,8,2).stable,null);
 assert.deepEqual(meta(dims[8]).proof,['F06','P40']);
 assert.ok([3,6,7,8,9].every(i=>meta(dims[i]).sourceids.includes('F06')));
 assert.equal(marks.some(m=>m.id==='F06'&&m.axis===9),false);
 for(const f of sources.filter(f=>meta(f).kind==='work')){
   assert.ok(meta(f).observations.some(o=>subjects.some(s=>s.name===o.axis)));
 }
});
test('knowledge in Markdown is backed by the same events as the interactive view',()=>{
 for(const [subject,g] of Object.entries(knowledge)){
  const article=dims.find(f=>f.id===subject);
  const keys=g.nodes.map(n=>n.key);
  assert.deepEqual(g.types.map(type=>g.nodes.filter(n=>n.kind===type).length),subject==='english'?[83,13]:[31]);
  for(const [, ...ids] of g.paths)assert.ok(ids.every(id=>keys.includes(id)));
  for(const n of g.nodes){
   assert.ok(article.md.includes(n.label));
   if(n.note)assert.ok(article.md.includes(n.note));
   assert.equal(n.status,classify(n.samples.map(i=>g.events[i])));
  }
  for(const e of g.events){
    const f=sources.find(g=>g.id===e.id);
    assert.ok(f.md.includes(e.text));
    assert.equal(e.project,meta(f).project);
    assert.ok(article.md.includes('['+e.id+']: '+posix.relative(posix.dirname(article.path),f.path)));
  }
 }
});
test('independent use across projects, later error and mere exposure remain distinct',()=>{
 const first={project:'P18',sign:'+'},other={project:'P38',sign:'+'};
 assert.equal(classify([first,first]),1);
 assert.equal(classify([first,other]),0);
 assert.equal(classify([first,other,{sign:'!'}]),1);
 assert.equal(classify([{sign:'~'}]),3);
 const state=(s,k)=>knowledge[s].nodes.find(n=>n.key===k).status;
 assert.deepEqual(['wait','duration','weight','cancelled'].map(k=>state('english',k)),[0,1,2,3]);
 assert.deepEqual(['divide','buffer','ceil','area'].map(k=>state('math',k)),[0,1,2,3]);
});
