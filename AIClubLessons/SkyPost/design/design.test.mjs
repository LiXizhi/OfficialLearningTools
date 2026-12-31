import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import {checkCourse} from '../factory.mjs';
import {checkSubjects} from './check.mjs';
import {snapshot} from './snapshot.mjs';
import {compile,fixture,replay,judge} from './replay.mjs';
const course=JSON.parse(readFileSync(new URL('./Course.json',import.meta.url)));
const study=rows=>compile(rows,{reviewed:true});
test('six pairs and four separate subject strands',()=>{
 assert.deepEqual([...checkCourse(course),...checkSubjects(course)],[]);
 const x=structuredClone(course);
 x.subjects[0].tasks[1]=x.subjects[0].tasks[0];
 assert.ok(checkSubjects(x).length);
});
test('different denominators, real intersection and per-person minimum',()=>{
 const x=study(fixture());
 assert.deepEqual([x.firstA.n,x.firstA.yes,x.firstB.n,x.firstB.yes],[264,60,264,54]);
 assert.deepEqual([x.a.n,x.a.yes,x.b.n,x.b.yes],[180,108,192,120]);
 assert.deepEqual([x.pair.n,x.pair.yes,x.pair.q25,x.pair.q75],[144,60,2,3]);
 assert.deepEqual(x.pair.histogram,[0,84,60,0,0,0]);
});
test('missing observation, another actor, or wrong protocol cannot imply independent work',()=>{
 const row=fixture()[40];
 assert.equal(judge(row).level,3);
 for(const change of [{actor:'peer'},{key:'other'},{first:null}])assert.equal(judge({...row,...change}),null);
 for(const change of [{first:[true,true]},{retry:null},{retry:[true,null]},{edit:false}])assert.equal(judge({...row,...change}).level,null);
});
test('same records count once, withdrawals and conflicts remove the participant',()=>{
 const r=fixture();
 assert.deepEqual(study([...r,...r]),study(r));
 assert.equal(study([...r,{...r[40],authorized:false}]).pair.n,143);
 assert.equal(study([...r,{...r[40],edit:false}]).pair.n,143);
 assert.equal(compile(r,{reviewed:true,holdout:'P20'}).pair.n,143);
});
test('do not release invalid cells',()=>{
 assert.equal(compile(fixture()),null);
 assert.equal(study(fixture(60)),null);
 assert.equal(study(fixture().map((r,i)=>({...r,site:i<500?'A':r.site}))),null);
 assert.equal(study(fixture(200)).pair,null);
 assert.ok(study(fixture(200)).a);
});
test('correction affects stage, small reference does not',()=>{
 assert.deepEqual(['one','both','peer','small','withdraw'].map(x=>replay(x).level),[2,3,2,3,2]);
 assert.equal(replay('small').pack,null);
});
test('full Markdown snapshot is internally linked and aligned',()=>{
 const {files}=snapshot(),notes=files.filter(x=>x.level===2);
 assert.equal(notes.length,10);
 const axis=JSON.parse(files[0].md.match(/^radar: (.*)$/m)[1]).find(x=>x.axis==='英语');
 assert.equal(axis.stable,3);assert.equal(axis.norm.n,144);
 const en=notes.find(f=>f.id==='english').md;
 assert.match(en,/stable: 3/);assert.match(en,/M03-听铃开门.md/);assert.match(en,/M11-最后一声鼓.md/);
 const paths=new Set(files.map(f=>f.path));
 for(const f of files)for(const [,link] of f.md.matchAll(/\]\(([^)]+\.md)\)/g))
   assert.ok(paths.has(posix.join(posix.dirname(f.path),decodeURIComponent(link))),link);
});
test('reader opens both evidence records with mixed-case keys',()=>{
 const source=readFileSync(new URL('../wiki/reader.js',import.meta.url),'utf8');
 const line=source.split('\n').find(x=>x.startsWith('const metadata='));
 const read=runInNewContext(line+'\nmetadata');
 for(const f of snapshot().files.filter(f=>['M03','M11'].includes(f.id))){
   assert.equal(read(f).judgeVersion,'EN-time-v1');
   assert.equal(read(f).events.length,4);
 }
});
