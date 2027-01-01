// Read LifeStory's local, redistributable picture-stock packs without executing code from the checkout.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { native } from '../native.js';
import { artSlots } from '../art.js';
import { compile } from '../author.js';
const [cmd,root,...args]=process.argv.slice(2);
if (!['find','apply'].includes(cmd) || !root) throw Error('art.mjs find LIFE 关键词…  |  apply LIFE book.json design.json illustrated.json');
const load=file=>JSON.parse(readFileSync(file,'utf8'));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const catalog=new Map(), meshes=new Map();
if(root!=='--native-only'){
  const folder=join(root,'data','picture-stock');
  for(const file of readdirSync(folder).filter(s=>/^[0-9a-f]{64}\.json$/.test(s))){
    const pack=load(join(folder,file));
    if(digest(pack)+'.json'!==file)throw Error('LifeStory 素材包校验失败 '+file);
    for(const [hash,obj] of Object.entries(pack)){
      if(Array.isArray(obj)){
        for(const card of obj) if(card?.license==='redistributable' && card.geometry && typeof card.name==='string')
          catalog.set('X'+card.id,card);
      } else if(obj?.parts) meshes.set(hash,obj);
    }
  }
  if(!catalog.size)throw Error('未找到 LifeStory 扩展目录');
}
console.error('内置',native.length,'扩展',catalog.size);
if(cmd==='find'){
  const matches=s=>args.some(k=>s.includes(k));
  for(const name of native) if(matches(name)) console.log(name);
  for(const [id,c] of catalog) if(matches(c.name+' '+c.description))console.log(id,c.name,c.description);
} else {
  const [src,design,dest]=args;
  const book=load(src), {pages,generated={}}=load(design);
  if(pages.length!==book.pages.length)throw Error('美术页数必须与教材一致');
  const stock=new Map([...catalog].map(([k,c])=>[c.name,k]));
  const counts={native:0,stock:0,generated:0};
  for(const [i,row] of book.pages.entries()) {
    const ids=pages[i];
    if(!Array.isArray(ids)||ids.length!==4)throw Error('P'+(i+1)+' 需要左右两个背景和两个前景');
    row.art=artSlots(ids.map(key=>{
      if(typeof key!=='string')throw Error('请填写模型名或 X 编号');
      if(native.includes(key)){counts.native++;return key}
      const c=catalog.get(stock.get(key)??key);
      if(c){
        const mesh=meshes.get(c.geometry);
        if(!mesh||digest(mesh)!==c.geometry)throw Error('素材缺失或损坏 '+key);
        counts.stock++;return mesh;
      }
      if(!Object.hasOwn(generated,key))throw Error('缺少模型 '+key+'，先搜索近义词，仍无匹配再用代码生成');
      counts.generated++;return generated[key];
    }));
  }
  compile(book);
  writeFileSync(dest,JSON.stringify(book),{flag:'wx'});
  console.log('模型使用次数',counts);
}
