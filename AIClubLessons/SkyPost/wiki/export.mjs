// Offline snapshot for the fictional semester. Never writes to a bound brain.
import {readAtlas,atlasRatings} from './atlas-markdown.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {createPages,semesters} from './pages.mjs';
import {radar,network,yearMap} from './draw.mjs';
const dir=process.argv[2];
if(!dir)throw Error('请指定一个新目录');
const load=f=>readFile(new URL(f,import.meta.url),'utf8');
const moon=process.argv.includes('--moon');
const now=moon||process.argv.includes('--current');
const atlas=!now&&process.argv.includes('--atlas');
const long=!now&&(atlas||process.argv.includes('--six-years'));
const {files,marks,knowledge}=moon?(await import('../design/snapshot.mjs')).snapshot():now?(await import('./current.mjs')).createCurrent():atlas?(await import('./atlas.mjs')).createAtlas():long?(await import('./longitudinal.mjs')).createLongitudinal():{files:createPages()};
const fields=p=>Object.fromEntries(p.md.split('---\n')[1].trim().split(/\n(?=[a-zA-Z][a-zA-Z0-9_-]*: )/).map(s=>[s.slice(0,s.indexOf(':')),JSON.parse(s.slice(s.indexOf(':')+2))]));
const axes=fields(files[0]).radar;
const data={files,semesters,radar:radar(axes),network:now?null:long?yearMap(axes,files,marks):network(files.map(f=>({...f,...fields(f)})))};
if(long){
 data.marks=marks;
 data.atlas=atlas;
 if(atlas){
  readAtlas(files);
  const snapshot=atlasRatings(files,fields);
  data.network=yearMap(snapshot.axes,files,snapshot.marks);
 }
 else data.knowledge=knowledge;
 data.comparisons=[0,1,2,3,4].map(i=>radar(axes,i));
}
const payload=now?{files,now:true}:atlas?{files,atlas:true}:data;
const charts=now?'function currentChart(axes){'+(await load('draw.mjs')).split('export function network')[0].replace('export function radar','function radar')+'\nreturn radar(axes)}':atlas?'function atlasCharts(axes,files,marks){'+(await load('draw.mjs')).replaceAll('export function ','function ')+'\nreturn {radar:radar(axes),network:yearMap(axes,files,marks),comparisons:[0,1,2,3,4].map(i=>radar(axes,i))}}':'';
const markup=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${atlas?fields(files[0]).learner:'云朵17'} 的第二大脑</title><style>${await load('reader.css')}${long?await load('knowledge.css'):''}${atlas?await load('atlas.css'):now?await load('current.css'):''}</style></head><body>
<div id="shade"></div>
<aside>
 <div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#086f65"/><g stroke-linejoin="round" stroke-width="2" stroke="#c7f8ea" fill="none"><path d="M7 24l13 7 13-7M7 19l13 7 13-7"/><path d="M7 14l13-7 13 7-13 7z" fill="#b7f5df"/></g></svg><div><strong>${atlas?fields(files[0]).learner:'云朵17'} 的第二大脑</strong><span>${now?'六年级下学期 · 当前画像':atlas?fields(files[0]).period+' · 一至六年级':long?'2021 秋 — 2027 春 · 一至六年级':'2026 秋季学期　·　六年级'}</span></div><button id="dismiss" data-icon="close" aria-label="关闭文件栏"></button></div>
 <label class="search"><span class="flex" data-icon="search"></span><input id="filter" type="search" placeholder="搜索文件或内容" aria-label="搜索文件或内容"><kbd>/</kbd></label>
 <div id="tree" aria-label="文件目录"></div>
 <footer><span>${files.length} 个 Markdown 文件</span><span>本地 · 模拟数据</span></footer>
</aside>
<main>
 <div class="bar">
 <button id="menu" data-icon="menu" aria-label="打开文件栏"></button>
 <div class="nav"><button id="back" title="后退" data-icon="left"></button><button id="forward" title="前进" data-icon="right"></button></div>
 <div class="crumb" id="crumb"></div>
 <div class="mode"><button id="preview">预览</button><button id="source">Markdown</button></div>
 <div class="toolbar"><button data-icon="copy" title="复制 Markdown" id="copy"></button><button data-icon="save" title="下载当前 Markdown 文件" id="save"></button></div>
 </div>
 <article id="sheet"></article>
</main><div id="snack" role="status"></div>
<script type="application/json" id="archive">${JSON.stringify(payload).replaceAll('<','\\u003c')}</script>
<script>${atlas?readAtlas.toString()+'\n'+atlasRatings.toString()+'\n'+charts:charts}
${long?await load(atlas?'atlas.js':'knowledge.js'):''}
${await load('reader.js')}</script></body></html>`;
await mkdir(dir);
for(const term of semesters)await mkdir(join(dir,term),{recursive:true});
async function put(path,value){
 const target=join(dir,path);await mkdir(dirname(target),{recursive:true});
 await writeFile(target,value,{flag:'wx'});
}
for(const f of files)await put(f.path,f.md);
await put('_wiki/assets/radar.svg',data.radar);
if(!now)await put('_wiki/assets/network.svg',data.network);
await put('index.html',markup);
console.log(files.length,'Markdown files in',dir);
