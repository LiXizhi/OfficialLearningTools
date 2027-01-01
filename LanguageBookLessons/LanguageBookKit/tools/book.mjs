import { readFileSync as read, writeFileSync as write, mkdirSync, existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { alignmentPrompt, anchors, promptForPage, shortAnswerOnly, editorPrompt, studentEdition, inspect, compile } from '../author.js';
const [action, file, arg] = process.argv.slice(2);
const usage = 'node tools/book.mjs prompts|check|export <book.json> [out/slug]';
if (!['prompts','check','export'].includes(action) || !file) throw Error(usage);
const b = JSON.parse(read(file,'utf8'));
if (!Array.isArray(b.pages) || !b.pages.length || !['en-US','ja-JP'].includes(b.lang) || !b.title?.trim()) throw Error('缺课名、页或语言');
if (action === 'prompts') {
  const prompts = b.pages.map(({source, script=''}, i) => {
    const input = {activity:'author',title:b.title,lang:b.lang,page:i+1,total:b.pages.length,
      ...anchors(source),source,transcript:script,shortAnswerOnly:shortAnswerOnly({source,script})};
    return {system:promptForPage(input),input};
  });
  console.log(JSON.stringify({alignmentPrompt,prompts,editorPrompt},null,2));
} else {
  const failures=[];
  const ja=b.lang==='ja-JP';
  const question=ja ? /[?？]|か。$/g : /[?？]/g;
  for (const [i,{source,plan:p}] of b.pages.entries()) {
    const errors=inspect(p,source);
    if (typeof p?.title?.[0]==='string' && (!p.title[0].match(ja?/[ぁ-ヿ一-龥]/:/[a-zA-Z]/) || (!ja && /[一-龥]/.test(p.title[0])))) errors.unshift('检查标题语言顺序');
    if(!errors.length){
      if (['talk','role'].includes(p.mode)) {
        if ((p.open[0].match(question)||[]).length!==1) errors.push('开场只问一个问题');
        for(const g of p.goals) if(!g[1].match(question)) errors.push('补问应是问句');
      }
      if (p.mode==='quiz') for(const [i,q] of p.quiz.entries()) {
        const compact = s=>s.replace(/\s/g,'');
        const printed = q[0].replace('（　）','('+q[2]+'/'+q[3]+')');
        const cue = p.listening?.[i];
        const pair = q[0] === '（　）' && q.slice(2,4).every(w=>source.includes(w)) && cue === q[2+q[4]];
        const word = cue && source.includes(cue) && q[0] === cue + ' （　）';
        if (!compact(source).includes(compact(q[0])) && !(cue && (compact(source).includes(compact(printed)) || pair || word)))
          errors.push('原题填空与 source 不一致');
      }
    }
    if(errors.length) failures.push('P'+(i+1)+' '+errors.join(' / '));
  }
  if(failures.length)throw Error(failures.join('\n'));
  // Project only typed learner fields. Never pass through a raw page or a work-only value.
  const clean=studentEdition(b);
  for (const [i,row] of clean.pages.entries()) {
    const {plan:p}=row;
    if(!['talk','role'].includes(p.mode))p.goals=[];
    if(p.mode!=='read') delete p.coach;
    if(p.mode!=='quiz') delete p.quiz;
    if(row.image!=null && (typeof row.image!=='string'||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(row.image)))throw Error('P'+(i+1)+' 图片只支持内嵌数据');
  }
  const pages=compile(clean).pages;
  console.log(pages.length,'页',pages.reduce((n,p)=>n+p.goals.length,0),'个主线目标');
  if(action==='export'){
    if (!arg) throw Error(usage);
    const dest=join(arg,'student.json');
    if(existsSync(dest))throw Error('目标已存在，请换版本目录');
    mkdirSync(arg,{recursive:true});
    clean.id=randomUUID();
    write(dest,JSON.stringify(clean),{flag:'wx'});
    console.log(dest);
  }
}
