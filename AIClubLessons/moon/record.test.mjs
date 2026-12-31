import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseNote,resultOf,appendRun,markdown,summarize} from './record.mjs';
const make=(id,note,at)=>({id,note,steps:[-1,0,1,2,3].map(beat=>({beat,air:beat>=at?12:0,solid:beat>=at?0:12}))});
const early=make('T1','Open the gate.',0);
const ok=make('T2','Open the gate after the third bell.',3);
test('narrow grammar never guesses at unfamiliar sentences',()=>{
 for(const [s,n] of [['Open the gate.',0],['Please open the gate after one bell!',1],['Open gate after two bells',2],['Open the gate after the third bell.',3],['Open gate after 3 bells.',3],['Open gate after three bell.',null],['Close the gate.',null],['Do not open the gate.',null],['<script>',null]])assert.equal(parseNote(s),n);
});
test('a plan is not evidence without matching reads',()=>{
 assert.equal(resultOf({...ok,steps:[]}),null);
 assert.equal(resultOf({...ok,steps:early.steps}),null);
 const corrupt=structuredClone(ok);corrupt.steps[3].air=2;
 assert.equal(resultOf(corrupt),null);
});
test('one record, two attempts, no automatic attribution',()=>{
 const doc={mode:'automation',runs:[],id:'demo',at:'today',updated:'today',world:'demo'};
 for(const r of [early,ok,ok])appendRun(doc,r);
 assert.deepEqual(summarize(doc),{first:false,retry:true,latest:true,observedCorrection:true,unknown:0});
 assert.equal(doc.runs.length,2);
 const note=markdown(doc);
 assert.match(note,/level":null/);assert.match(note,/synthetic: true/);
 assert.match(note,/research: false/);assert.match(note,/未观察到完整通过过程/);
});
test('unknown evidence does not change the attempt order',()=>{
 const r=summarize({runs:[{...early,steps:[]},ok]});
 assert.equal(r.first,null);assert.equal(r.retry,true);assert.equal(r.observedCorrection,false);
});
test('a correct first note does not need a manufactured edit',()=>{
 const r=summarize({runs:[ok]});
 assert.equal(r.first,true);assert.equal(r.retry,null);assert.equal(r.observedCorrection,false);
});
