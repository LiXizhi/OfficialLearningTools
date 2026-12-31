import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {editor,checkCourse} from '../factory.mjs';
import {checkSubjects,checkCapture} from './check.mjs';
import {replay} from './replay.mjs';
if(!process.argv[2])throw Error('指定未使用的输出目录');
const dir=resolve(process.argv[2]);
const get=f=>readFile(new URL(f,import.meta.url),'utf8');
const put=(name,data)=>writeFile(join(dir,name),data,{flag:'wx'});
const course=JSON.parse(await get('Course.json'));
const capture=JSON.parse(await get('Capture.json'));
const errors=[...checkCourse(course),...checkSubjects(course),...checkCapture(course,capture)];
if(errors.length)throw Error(errors.join('\n'));
await mkdir(dir);
for(const f of ['Design.md','Example.md','Prompt.md','Course.json','Capture.json','Protocol.md','README.md'])await put(f,await get(f));
execFileSync(process.execPath,[fileURLToPath(new URL('../wiki/export.mjs',import.meta.url)),join(dir,'brain'),'--moon']);
const prompt=await get('Prompt.md');
const expand={phase:'expand',course,weeks:[11],capture:{...capture,tasks:capture.tasks.filter(t=>t.task==='E11')}};
await put('Expand11.md',prompt.split('## 任务输入')[0]+'## 任务输入\n\n'+JSON.stringify(expand,null,2)+'\n');
await put('Week11.md',(await get('../../moon11/Lesson.md')).replaceAll('../SkyPost/design/',''));
await put('Factory.html',editor(prompt,checkSubjects).replace('value="5" id="lo"','value="1" id="lo"').replace('value="6" id="hi"','value="9" id="hi"').replace('云上邮局 | 浮岛 | 断航和停电后如何投递 | 可接班的邮局','月光游园会 | 夜间乐园 | 没有值守也能让朋友玩得明白 | 可接班的游乐设施'));
const states=['one','both','peer','small','withdraw'].map(x=>replay(x));
await put('Reference.json',JSON.stringify(states[1].pack,null,2));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const inline=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(([\w.]+)\)/g,'<a href="$2">$1</a>').replaceAll(String.fromCharCode(96),'');
function article(md){
 return md.trim().split(/\r?\n\r?\n/).map(p=>{
  if(p.startsWith('|'))return '<div class="wrap"><table>'+p.split(/\r?\n/).filter((_,i)=>i!==1).map((row,i)=>{
    const tag=i?'td':'th';return '<tr>'+row.slice(1,-1).split('|').map(c=>'<'+tag+'>'+inline(c)+'</'+tag+'>').join('')+'</tr>';
  }).join('')+'</table></div>';
  if(p.startsWith('#'))return '<h2>'+inline(p.replace(/^#+ /,''))+'</h2>';
  return '<p>'+inline(p).replaceAll('\n','<br>')+'</p>';
 }).join('');
}
const articleCache={design:article(await get('Design.md')),example:article(await get('Example.md'))};
const body=(await get('page.html')).replace('<!--design-->',()=>articleCache.design).replace('<!--example-->',()=>articleCache.example).replace('/*states*/',JSON.stringify(states));
await put('index.html',body);
console.log('写入 '+dir);
