import test from 'node:test';
import assert from 'node:assert/strict';
import {posix} from 'node:path';
import {skills} from '../course.mjs';
import {createPages,semesters} from './pages.mjs';
const files=createPages();
const props=f=>Object.fromEntries(f.md.split('---\n')[1].trim().split(/\n(?=[a-z]+: )/).map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
test('one fixed Markdown per radar axis, with all 12 indicators inside',()=>{
 const axes=props(files[0]).radar,dimensionFiles=files.filter(f=>f.level===2);
 assert.deepEqual(dimensionFiles.map(f=>f.name),skills);
 assert.equal(axes.length,6);
 const indicators=[];
 for(const a of axes){
  const f=dimensionFiles.find(d=>d.name===a.axis);
  assert.equal(a.file,'[['+f.name+']]');
  const {evidence,sources}=props(f);
  assert.equal(new Set(evidence.map(e=>e.source)).size,2);
  assert.equal(Math.min(...evidence.map(e=>e.level)),a.stable);
  assert.equal(Math.max(...evidence.map(e=>e.level)),a.peak);
  for(const e of evidence){
    indicators.push(e.indicator);
    assert.ok(sources.includes(e.source));
    assert.ok(f.md.includes('('+encodeURI('../../'+e.source)+')')||f.md.includes('('+('../../'+e.source).replaceAll(' ','%20')+')'));
  }
 }
 assert.deepEqual(indicators.sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));
});
test('only populated terms contribute evidence',()=>{
 assert.equal(semesters.length,18);
 assert.equal(new Set(semesters).size,18);
 assert.equal(semesters[10],'_docs/六年级/上学期');
 for(const f of files.filter(f=>f.level===3)){
  assert.ok(f.path.startsWith(semesters[10]+'/云上邮局/'));
  assert.match(f.md,/## 关联维度\n\n\[/);
 }
});
test('no orphan sources or broken wiki or relative links',()=>{
 const sources=new Set();
 for(const f of files){
  for(const [,name] of f.md.matchAll(/\[\[(.*?)\]\]/g))assert.equal(files.filter(p=>p.name===name).length,1);
  for(const [,url] of f.md.matchAll(/\]\((.*?\.md)\)/g)){
    const path=posix.join(posix.dirname(f.path),decodeURIComponent(url));
    assert.ok(files.some(p=>p.path===path),path);
  }
  for(const path of props(f).sources||[]){
   assert.ok(files.some(p=>p.level===3&&p.path===path),path);sources.add(path);
  }
 }
 assert.equal(sources.size,17);
 assert.equal(files.length,24);
});
