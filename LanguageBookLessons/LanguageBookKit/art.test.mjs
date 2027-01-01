import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {badge} from './examples/paper.mjs';
import {artSlots} from './art.js';
import {compile,studentEdition} from './author.js';

test('only finite bounded V3 parts, no scripts, arbitrary model names or degenerate geometry',()=>{
  for(const bad of [
    'some/path.js', {...badge('LEE'),script:'foo'}, {...badge('LEE'),parts:Array(65).fill(['box',0,0,0,1,1,1,'#112233'])},
    ...[['box',Infinity,1,1,1,1,1,'#112233'],['rod',0,0,0,0,0,0,1,'#123456'],
      ['tri',0,0,0,1,1,1,2,2,2,'#123456'],['url','http://invalid']].map(part=>({...badge('LEE'),parts:[part]}))
  ])assert.throws(()=>artSlots(['学校大门','机场航站楼',bad,'地球仪']));
});

test('native and extension before generated, round-trip slots and keep old lessons unchanged',t=>{
  const dir=mkdtempSync(join(tmpdir(),'kit-art-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const pack=join(dir,'data','picture-stock');
  mkdirSync(pack,{recursive:true});
  const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
  const stock=badge('AMY'), cards=[{id:4000,name:'试验姓名卡',source:'test',license:'redistributable',geometry:hash(stock)}];
  const data={[hash(stock)]:stock,[hash(cards)]:cards};
  writeFileSync(join(pack,hash(data)+'.json'),JSON.stringify(data));
  const plan={pages:Array.from({length:4},()=>['学校大门','列柱大学礼堂','试验姓名卡','新胸卡']),
    generated:{'学校大门':{},'试验姓名卡':{},'新胸卡':badge('LEE')}};
  const input=join(dir,'recipe.json'),dest=join(dir,'book.json');
  writeFileSync(input,JSON.stringify(plan));
  execFileSync(process.execPath,['tools/art.mjs','apply',dir,'examples/book.json',input,dest]);
  const plain=studentEdition(JSON.parse(readFileSync('examples/book.json')));
  assert(!('art' in plain.pages[0]));
  const b=studentEdition(JSON.parse(readFileSync(dest)));
  const [a,bg,c,d,who]=compile(b).pages[0].stage;
  assert.equal(a[0],'学校大门');
  assert.equal(bg[0],'列柱大学礼堂');
  assert.deepEqual(c[0].parts,stock.parts);
  assert.deepEqual(d[0].parts,badge('LEE').parts);
  assert.deepEqual([c[7],d[7],who[7]],['item0','item1','teacher']);
  assert.deepEqual(b.pages[0].plan,plain.pages[0].plan);
});
