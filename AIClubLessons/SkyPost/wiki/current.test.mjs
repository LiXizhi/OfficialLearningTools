import {test} from 'node:test';
import assert from 'node:assert/strict';
import {posix} from 'node:path';
import {createCurrent} from './current.mjs';
const {files}=createCurrent();
const notes=files.filter(f=>f.level===2),chinese=notes.find(f=>f.id==='chinese');
test('one current note per axis, with no annual history or subvolumes',()=>{
 assert.equal(notes.length,10);
 assert.equal(files.filter(f=>f.parent).length,0);
 for(const f of files.filter(f=>f.level<3))assert.doesNotMatch(f.md,/annual:|history"|分册|一年级|五年级/);
 const radar=JSON.parse(files[0].md.match(/^radar: (.+)$/m)[1]);
 for(const n of notes)assert.equal(radar.find(a=>a.axis===n.name).stable,+n.md.match(/^stable: (\d+)/m)[1]);
});
for(const note of notes)test(note.name+' puts judgement first, then seven sourced sections',()=>{
 assert.match(note.md.split('\n').slice(0,8).join('\n'),/current: .+\nstrength: .+\ngap: .+\nnext:/);
 const body=note.md.split('\n---\n')[1],chapters=body.split('\n## ');
 assert.equal(chapters.length,8);
 for(const part of chapters.slice(1))assert.match(part,/\]\(\.\.\/\.\.\/_docs\/六年级\//);
 const count=body.replace(/\[[^\]]+\]\([^)]+\)/g,'').match(/[\u4e00-\u9fff]/g).length;
 assert.ok(count>900&&count<1800,count);
 const first=body.trim().split('\n\n').slice(1,5);
 for(const [i,key] of ['current','strength','gap','next'].entries()){
   const value=JSON.parse(note.md.split(key+': ')[1].split('\n')[0]);
   assert.ok(value.length>10&&first[i].includes(value),key);
   assert.doesNotMatch(value,/\[|\]|_docs|\*\*/);
 }
 assert.match(chapters[0],/长处[\s\S]+短处[\s\S]+当前重点/);
 const stage=note.md.match(/^stable: (\d+)/m)[1];
 assert.ok(files[0].md.includes('|[['+note.name+']]|L'+stage+' '));
 assert.ok(body.includes('六年级下学期 · L'+stage+' '));
 assert.ok(body.includes('[[能力雷达]]'));
});
test('Chinese examples preserve original wording and course references',()=>{
 assert.match(chinese.md,/必须.+必需/);
 assert.ok(chinese.md.includes('E04-三步航图.md')&&chinese.md.includes('E12-申诉牌.md'));
});
test('all citations resolve without the older volumes',()=>{
 const paths=new Set(files.map(f=>f.path));
 for(const f of files){
  for(const [,uri] of f.md.matchAll(/\]\(([^)]+\.md)\)/g)){
   const path=posix.join(posix.dirname(f.path),decodeURIComponent(uri));
   assert.ok(paths.has(path),path);
  }
  for(const [,name] of f.md.matchAll(/\[\[([^\]]+)\]\]/g))assert.ok(files.some(p=>p.name===name),name);
 }
});
