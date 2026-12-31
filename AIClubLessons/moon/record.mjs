// A deliberately limited reader. Unsupported phrasing is not a failed attempt.
export function parseNote(text){
 if(typeof text!=='string'||text.length>80||!/^[-A-Za-z0-9 .,!?]+$/.test(text))return null;
 const m=/^(?:please )?open (?:the )?gate(?: (?:after (?:the )?(first|second|third|1st|2nd|3rd) bell|after (?:(one|1) bell|(two|three|2|3) bells)|now))?[.!]?$/i.exec(text.trim().replace(/ +/g,' '));
 if(!m)return null;
 const words=[['first','1st','one','1'],['second','2nd','two','2'],['third','3rd','three','3']];
 return words.findIndex(w=>w.includes((m[1]||m[2]||m[3]||'').toLowerCase()))+1;
}
export function resultOf(attempt){
 const {steps,note}=attempt;
 const target=parseNote(note);
 if(target===null||steps.length!==5||steps.some((s,i)=>s.beat!==i-1||!Number.isInteger(s.solid)||!Number.isInteger(s.air)||
    !(s.solid===12&&s.air===0||s.solid===0&&s.air===12))||steps[0].solid!==12)return null;
 const openAt=steps.find(s=>s.air===12)?.beat;
 if(openAt===undefined||steps.some(s=>(s.beat>=openAt)!==(s.air===12))||openAt!==target)return null;
 return {openAt,match:openAt===3};
}
export function appendRun(doc,run){
 if(!doc.runs.some(r=>r.id===run.id))doc.runs.push(run);
}
export function summarize(doc){
 const completed=doc.runs.filter(r=>resultOf(r));
 const [first,second]=doc.runs,last=doc.runs.at(-1);
 const improved=completed.some((r,i)=>i>0&&resultOf(r).match&&completed.slice(0,i).some(p=>!resultOf(p).match&&p.note!==r.note));
 const outcome=r=>r?resultOf(r)?.match??null:null;
 return {first:outcome(first),retry:outcome(second),
   latest:outcome(last),observedCorrection:improved,unknown:doc.runs.length-completed.length};
}
export function markdown(doc){
 const obs=summarize(doc);
 const header={title:'月光游园会 · 听铃开门',layer:3,type:'source',synthetic:doc.mode==='automation',runMode:doc.mode,course:'moon',schema:'club/moon/2',task:'E03',week:3,
   protocol:'moon-gate-web/1',id:doc.id,workRoot:doc.world,at:doc.at,updated:doc.updated,grade:null,term:null,place:null,client:'web',mode:'solo-script',
   opportunity:'self-selected',help:'unknown',actor:'session',source:'Web Paracraft CLI + H5',reflection:null,star:null,research:false,
   observations:{...obs,checks:['固定语法识别开门动作','引擎门洞在第三声后打开'],evidence:doc.runs.filter(r=>resultOf(r)).map(r=>r.id),axis:'英语',strand:'书面时间条件',level:null,eligibleForNorm:false},runs:doc.runs,...(doc.capture?{capture:doc.capture}:{})};
 const intro=obs.latest===null?'没有完整的门洞回读，本轮暂不判定。':obs.observedCorrection?
   '同一局中先出现提前开门，修改留言后，门在第三声铃后打开。':'已记录门的实际开启时点。尚未观察到从提前开门到改准的完整变化。';
 const lines=['---',...Object.entries(header).map(([k,v])=>k+': '+JSON.stringify(v)),'---','',
   '# 月光游园会 · 听铃开门','','第 3 周 · '+(doc.mode==='automation'?'自动化试玩，非学生数据':'自由试玩，操作者身份未经核实')+' · 不进入常模','',
   '## 游戏约定','','给守门角色留一张英文纸条，让门在第三声铃后打开。守门角色按固定句型行动。记录从关门、零拍到第三拍的门洞回读。','',
   '## 作品证与过程证',''];
 for(const [i,r] of doc.runs.entries()){
   const v=i+1;
   const result=resultOf(r);
   const points=r.steps.map(s=>s.air===12?'开':s.solid===12?'关':'非完整').join(' → ');
   lines.push('### v'+v+' · '+r.id,'',
    '- 课程页输入　'+r.note+'（'+(r.paste?'本局检测到粘贴':'本局未检测到粘贴')+'，'+(r.hint?'已看句型提示':'未打开句型提示')+'）',
    '- 固定角色计划　'+(parseNote(r.note)===0?'立即开门':'第 '+parseNote(r.note)+' 声铃后开门'),
    '- 门洞 12 格回读　'+(points||'无回执'),
    '- 系统结果　'+(result?(result.match?'第三声铃后开门，符合约定':result.openAt?'第 '+result.openAt+' 声铃后开门，提前':'铃响前开门，提前'):'读取不完整或状态冲突，未知'),
    '- 通过门洞　'+(r.passage?'开门后在门内外连续采到本机角色移动，已到达门后':'未观察到完整通过过程'),'');
 }
 lines.push('## 可支持的判断','',intro,'','这里只能确认本次输入和固定角色的执行结果。输入来自课程页，门由脚本改变，方块状态来自引擎。不能证明本人独立写作、理解词义或与真人协作。未定级。','',
  '## 反思证与一星','','无本人说明，未确认星标。保留留言版本和门洞读数，不包含完整世界存档。','');
 if(obs.unknown)lines.push('本局存在不完整的回读，不以其他轮次替补。','');
 return lines.join('\n');
}
