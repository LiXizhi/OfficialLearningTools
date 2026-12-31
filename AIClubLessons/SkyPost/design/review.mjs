// Package only the four Markdown notes read back by the opt-in live test.
import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {editor,checkCourse} from '../factory.mjs';
import {checkSubjects,checkCapture} from './check.mjs';
const [evidence,output]=process.argv.slice(2);
if(!evidence||!output)throw Error('需要实测目录和新输出目录');
const input=resolve(evidence),dir=resolve(output);
const get=file=>readFile(new URL(file,import.meta.url),'utf8');
const course=JSON.parse(await get('Course.json')),capture=JSON.parse(await get('Capture.json'));
const errors=[...checkCourse(course),...checkSubjects(course),...checkCapture(course,capture)];
if(errors.length)throw Error(errors.join('\n'));
await mkdir(dir);
const put=async(p,s)=>{const f=join(dir,p);await mkdir(dirname(f),{recursive:true});await writeFile(f,s,{flag:'wx'})};
const records=[];
for(const version of ['v1','v2','v3']){
 const base=version+'/_docs/社团课/月光游园会/';
 const names=await readdir(join(input,base));
 const notes=[];
 for(const path of [version+'/_wiki/能力雷达.md',version+'/_wiki/concepts/英语.md',...['M11','M03'].map(prefix=>{
   const found=names.filter(n=>n.startsWith(prefix+'-')&&n.endsWith('.md'));
   if(found.length!==1)throw Error('实测文件有歧义');
   return base+found[0];
 })]){
   const md=await readFile(join(input,path),'utf8');
   if(!md.split('---\n')[1].includes('synthetic: true'))throw Error('只导出自动化测试数据');
   notes.push({md,path});await put(path,md);
 }
 records.push(notes);
}
for(const name of ['run1.png','run2.png','run3.png','during.png','stage.png'])await copyFile(join(input,name),join(dir,name));
for(const name of ['Prompt.md','Protocol.md','Capture.json','Course.json'])await put(name,await get(name));
const prompt=await get('Prompt.md');
await put('Factory.html',editor(prompt,checkSubjects).replace('value="5" id="lo"','value="1" id="lo"').replace('value="6" id="hi"','value="9" id="hi"'));
const expand={phase:'expand',course,weeks:[11],capture:{...capture,tasks:capture.tasks.filter(t=>t.task==='E11')}};
await put('Expand11.md',prompt.split('## 任务输入')[0]+'## 任务输入\n\n'+JSON.stringify(expand,null,2)+'\n');
await put('Week11.md',(await get('../../moon11/Lesson.md')).replaceAll('../SkyPost/design/',''));
await put('index.html',(await get('Review.html')).replace('/*records*/[]',()=>JSON.stringify(records).replaceAll('<','\\u003c')));
