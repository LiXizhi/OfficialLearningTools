// Offline aggregation. One authorized row per learner, across devices.
// No network, source workspace access, or automatic publication.
import './norms.js';
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';

const [, ,input,output]=process.argv;
if(!input||!output)throw Error('用法见 Norms.md。需要提供研究清单路径和新的输出文件路径。');
const base=dirname(resolve(input));
const manifest=JSON.parse(await readFile(input,'utf8'));
const participants=[];
const files=new Set();
// A later withdrawal applies to every earlier export. Do not even open it.
const removed=new Set(manifest.participants.filter(p=>p.authorized!==true).map(p=>p.code));
for(const {code,site,authorized,file} of manifest.participants){
    if(removed.has(code)){participants.push({code,authorized:false});continue}
    if(typeof file!=='string'||!/^[-_a-zA-Z0-9]+\.json$/.test(file)||files.has(file.toLowerCase()))
        throw Error('请使用不重复的样本文件名，只能包含英文、数字、下划线和短横线。');
    files.add(file.toLowerCase());
    const sample=JSON.parse(await readFile(join(base,file),'utf8'));
    participants.push({code,site,authorized,sample});
}
const {pack,suppressed}=ClubNorms.aggregate({...manifest,participants});
const total=Object.keys(pack.cells).length;
console.log('合格组',total,'未达门槛组',suppressed);
if(total)await writeFile(output,JSON.stringify(ClubNorms.reference(pack),null,2)+'\n',{flag:'wx'});
else console.log('未生成常模包，继续收集同条件观察。');
