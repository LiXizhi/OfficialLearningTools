import test from 'node:test';
import assert from 'node:assert/strict';
import './norms.js';
const N=ClubNorms;
const s=()=>({week:2,events:[],notes:[],moments:[]});
function record(p,kind,paired=false){
    N.record(p,kind,paired);p.events.push({kind,w:p.week});
}
function example(){
    const p=s();
    record(p,'cost');record(p,'buy');
    p.moments.push({at:1234567,week:2,normContext:'individual',trace:[{kind:'edit'}],title:'私人作品'});
    p.notes.push({at:1234567,normSchema:N.schema,levels:[0,2,3,0,0,0],fact:'私人反思',mirror:{tags:[{id:8,status:'正在做到'}]}});
    return p;
}
const population=n=>Array.from({length:n},(_,i)=>{
    const sample=N.sample(example());
    sample.cells['2/individual/first']=i%4===0?2:1;
    if(sample.cells['2/individual/first']===2)delete sample.cells['2/individual/retry'];
    sample.cells['2/individual/ability3']=i%3+1;
    return {code:'p'+i,site:'s'+i%4,authorized:true,sample};
});
const build=(participants,scoringChecked=true)=>N.aggregate({participants,version:'pilot-v1',scoringChecked}).pack;
test('uses the actual first attempt and retry only, separates assistance and never projects a missing observation',()=>{
    const p=s();
    record(p,'cost');record(p,'ask');record(p,'cost',true);record(p,'buy');
    assert.deepEqual(N.sample(p).cells,{'2/individual/first':1,'2/pair-ai/retry':1});
    const old=s();old.events=[{w:2,kind:'cost'}];record(old,'buy');
    assert.deepEqual(N.sample(old).cells,{});
    const clean=s();record(clean,'buy');record(clean,'buy');
    assert.deepEqual(N.sample(clean).cells,{'2/individual/first':2});
    assert.deepEqual(N.sample({...clean,importedLayout:true}).cells,{});
});
test('small, duplicated, withdrawn or single-site samples cannot publish',()=>{
    const data=population(99);
    assert.deepEqual(build([...data,...data]).cells,{});
    assert.deepEqual(build([...population(100),{code:'p0',authorized:false}]).cells,{});
    assert.deepEqual(build(population(120).map(x=>({...x,site:'s1'}))).cells,{});
    assert.deepEqual(build(population(120).map((x,i)=>i<80?{...x,site:'one'}:x)).cells,{});
    assert.throws(()=>build([...data,{...data[0],site:'conflict'}]));
    assert.throws(()=>N.reference(build(data)));
});
test('checks the sequence of attempts and cohort before counting a rating',()=>{
    for(const [key,value] of [['2/individual/first',2],['2/individual/first',undefined],['2/pair/ability5',3]]){
        const data=population(120);
        const {cells}=data[1].sample;
        if(value)cells[key]=value;else delete cells[key];
        assert.throws(()=>build(data));
        assert.equal(build([...data,{code:data[1].code,authorized:false}]).cells['2/individual/first'].n,119);
    }
});
test('compares only matching conditions, exposes no personal identifiers and never changes personal levels',()=>{
    const p=example(),before=JSON.stringify(p);
    const data=population(160),pack=build(data);
    const matches=N.compare(p,pack);
    assert.equal(matches.find(x=>x.metric==='first').rate,25);
    assert.equal(matches.find(x=>x.metric==='retry').n,120);
    assert.equal(matches.find(x=>x.metric==='ability3').low,1);
    assert.equal(matches.find(x=>x.metric==='tag8').rate,0);
    assert.equal(matches.some(x=>x.metric==='ability1'),false);
    assert.equal(N.compare(p,build(data,false)).length,2);
    assert.doesNotMatch(JSON.stringify([pack,N.sample(p)]),/私人|1234567|p120/);
    assert.equal(JSON.stringify(p),before);
    p.moments[0].normContext='pair';
    assert.equal(N.compare(p,pack).length,2);
});
test('rejects unknown metrics, invalid distributions, incompatible versions and undersized references',()=>{
    const pack=build(population(140));
    assert.throws(()=>N.reference({...pack,schema:'new'}));
    assert.throws(()=>N.reference({...pack,cells:{'1/individual/tag7':{n:125,sites:3,largest:50,rate:33}}}));
    for(const field of [{rate:103},{n:99},{sites:2},{largest:100}]){
        const invalid=structuredClone(pack);Object.assign(invalid.cells['2/individual/first'],field);
        assert.throws(()=>N.reference(invalid));
    }
});
