import test from 'node:test';
import assert from 'node:assert/strict';
import {study,simulate,child,pairs,judge,group,stable} from './study.mjs';
import {checkCourse} from './factory.mjs';
import {weeks,forces,skills} from './course.mjs';
import {comparison,sample,simulateHandoffs,measures,nextObservation} from './handoff.mjs';
import {portrait} from './portrait.mjs';
test('paired handoffs use actual joint observations, never impute or count a retry as first success',()=>{
 const cohort=simulateHandoffs(),d=comparison(cohort);
 assert.deepEqual(d.me,{found:7,ready:2,repaired:5,chances:6,gap:5});
 assert.deepEqual([d.n,d.unusual],[289,30]);
 assert.deepEqual(comparison(cohort.concat(cohort)),d);
 assert.equal(comparison(cohort.slice(0,80)),null);
 assert.equal(measures(sample.slice(1)),null);
 assert.equal(measures(sample.map((r,i)=>i===0?{...r,repair:true}:r)),null);
 assert.equal(comparison(cohort,sample.map((r,i)=>i===2?null:r)),null);
 assert.equal(nextObservation('spoken').updateLevel,false);
});
test('standalone views contain only their intended material',()=>{
 for(const role of ['Teacher','Family'])assert.doesNotMatch(portrait('',role),/data-self|我选的|我的三个瞬间|模拟修订|续费率/);
 assert.doesNotMatch(portrait('','Student'),/常模|同组|P88|L4|研究/);
 assert.match(portrait('','Personal'),/解释/);
});
test('fixed study pairs are complete, disjoint and matched',()=>{
 const c={id:'sky',schema:'1',minutes:45,grades:[5,6],synthetic:true,
 sessions:weeks.map(x=>({...x,skill:skills[x.skill]||null,force:forces[x.force],reference:x.skill!==null})),
 pairs:pairs.map((p,i)=>({skill:skills[i],tasks:p.map(x=>x.id)}))};
 assert.deepEqual(checkCourse(c),[]);
 c.pairs[0].tasks[0]='E07';
 assert.ok(checkCourse(c).length);
});
test('the same criteria apply to linked personal and cohort observations',()=>{
 const {areas,indicators}=study(),solution=areas[2];
 assert.deepEqual(areas.map(a=>a.value),[3,3,4,2,2,3]);
 assert.equal(solution.n,330);
 assert.deepEqual(solution.counts,[48,122,96,51,7,6]);
 assert.equal(solution.mid,'88%');
 assert.deepEqual(indicators.filter(x=>!x.status).map(x=>x.id),['E04','E13']);
 assert.deepEqual(indicators.filter(x=>x.skill===2).map(x=>[x.yes,x.n]),[[156,321],[90,310]]);
 for(const a of areas)assert.equal(a.counts.reduce((s,n)=>s+n),a.n);
});
test('missing second observation blocks stability, missing reflection blocks the indicator only',()=>{
 const c=structuredClone(child);
 c.rows=c.rows.filter(x=>x.week!==11);
 assert.equal(stable(c,pairs[2]),null);
 const r=c.rows.find(x=>x.week===3);r.events=r.events.filter(x=>x!=='explain');
 assert.deepEqual([judge(c,weeks[2]).level,judge(c,weeks[2]).status],[4,null]);
 r.condition='同桌';assert.equal(judge(c,weeks[2]),null);
});
test('no weighted retries, no assessed child, no comparison if too small or concentrated',()=>{
 const s=simulate(),score=p=>stable(p,pairs[2]);
 assert.equal(group([...s,...s,child],score).n,330);
 assert.equal(group(s.slice(0,99),score),null);
 assert.equal(group(s.map(p=>({...p,site:'A'})),score),null);
 assert.equal(group(s.map((p,i)=>i<250?{...p,site:'A'}:p),score),null);
});
