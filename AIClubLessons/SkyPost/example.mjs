// This standalone offline example writes only to a new output directory.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {report} from './report.mjs';
import {weeks,skills,forces,tags} from './course.mjs';
import {simulate,child,study,brainNote,pairs,version} from './study.mjs';
import {editor,checkCourse} from './factory.mjs';
import {dossier,writePortraits} from './dossier.mjs';
const dir=process.argv[2];
if(!dir)throw Error('请指定一个新目录存放模拟档案');
await mkdir(dir);
const put=(file,txt)=>writeFile(join(dir,file),txt,{flag:'wx'});
const json=x=>JSON.stringify(x,null,2)+'\n';
const css=await readFile(new URL('style.css',import.meta.url),'utf8');
const results=study();
await put('Report.html',report(css));
await put('Brain.md',dossier()+brainNote(results).split('\n').slice(4).join('\n'));
await writePortraits(put,await readFile(new URL('portrait.css',import.meta.url),'utf8'));
await put('Student.json',json({...child,portfolio:weeks.map(({id,work,trace,voice})=>({id,work,trace,voice}))}));
await put('Cohort.jsonl',simulate().map(p=>JSON.stringify(p)).join('\n')+'\n');
await put('Reference.json',json({version,synthetic:true,areas:results.areas.map(({label,pair,n,sites,largest,counts,low,high})=>({label,tasks:pair.map(x=>x.id),n,sites,largest,counts,low,high})),
 indicators:results.indicators.map(({id,tag,n,sites,largest,yes})=>({id,tag,n,sites,largest,yes}))}));
const manifest={id:'sky-post',schema:'club-sample/sky56/1',synthetic:true,grades:[5,6],minutes:45,
 sessions:weeks.map(({w,id,title,hook,play,variant,anchor,tag,aux,skill,force,mode,checks})=>({w,id,title,hook,play,variant,anchor,tag,aux,force:forces[force],skill:skills[skill]||null,mode,checks,reference:skill!==null})),
 pairs:pairs.map((pair,i)=>({skill:skills[i],tasks:pair.map(x=>x.id)}))};
const errors=checkCourse(manifest);
if(errors.length)throw Error(errors.join('\n'));
await put('Course.json',json(manifest));
const prompt=await readFile(new URL('Prompt.md',import.meta.url),'utf8');
await put('Prompt.md',prompt);
await put('Evidence.md',await readFile(new URL('Evidence.md',import.meta.url),'utf8'));
await put('Factory.html',editor(prompt));
const head=await readFile(new URL('guide.md',import.meta.url),'utf8');
await put('Course.md',head+'\n\n'+weeks.map(x=>{
 const prev=weeks[x.w-2]?.anchor||'自由搭建',next=weeks[x.w]?.anchor||'失联恢复';
 return ['## 第 '+x.w+' 周 · '+x.title+'　'+x.id,
 '**AI 角色开场**　“'+x.hook+'”',
 '**孩子可以这样玩**　'+x.play+' '+x.variant,
 '**知识连接**　'+prev+' → **'+x.anchor+'** → '+next,
 '**三证一星**　保留本人版本或演示（如“'+x.work+'”），观察“'+x.checks.join('”和“')+'”。孩子愿意时，用动作或自己的话演示改了什么。可自选一'+(['问','改','作','改'][x.force])+'，不强制点亮。',
 '**观察位置**　'+forces[x.force]+' · 主指标 '+x.tag+' '+tags[x.tag]+'，辅指标 '+x.aux+' '+tags[x.aux]+'。'+(x.skill===null?'自由活动，只入个人档案。':'参照条件为'+x.mode+'。'+skills[x.skill]+'与 '+pairs[x.skill].find(t=>t.w!==x.w).id+' 配对。'),
 '**第二大脑**　链接作品版本、行动与帮助来源到“'+x.anchor+'”。下次只调用与“'+next+'”相关的一条记录。'
 ].join('\n\n');
}).join('\n\n'));
