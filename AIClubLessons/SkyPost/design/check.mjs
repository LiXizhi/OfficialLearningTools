// This function is also included verbatim in the offline editor.
export function checkSubjects(c){
 const problems=[];
 const names=['语文','数学','英语','科学'];
 if(!Array.isArray(c.subjects)||c.subjects.length!==4)return ['需要四门学科各一组覆盖登记'];
 if(!Array.isArray(c.gaps)||c.gaps.length)problems.push('标明 gaps，存在缺口时先保留草稿');
 const text=s=>typeof s==='string'&&s.trim().length;
 for(const s of c.sessions){
   if(s.subject==null)continue;
   const {name,strand,checks}=s.subject;
   if(!s.reference||!names.includes(name)||!text(strand)||!Array.isArray(checks)||checks.length!==2||
      !checks.every(text)||checks[0]===checks[1]||checks.some(check=>s.checks.includes(check)))
      problems.push(s.id+' 学科需两条独立判据和能力面，确认不是同一次通关重复计分');
 }
 for(const name of names){
   const pair=c.subjects.find(p=>p?.name===name);
   if(!text(pair?.scope)||!Array.isArray(pair?.tasks)||pair.tasks.length!==2){problems.push(name+' 缺少范围或两个指定任务');continue}
   const [a,b]=pair.tasks.map(id=>c.sessions.find(s=>s.id===id));
   if(!a||!b||a===b||!a.reference||!b.reference||a.subject?.name!==name||b.subject?.name!==name||a.subject.strand===b.subject.strand)
     problems.push(name+' 需不同周、两个能力面及与周卡一致的学科');
 }
 return problems;
}
export function checkCapture(course,manifest){
 const errors=[];
 if(manifest?.version!=='club-observation/1'||manifest.course!==course.id||manifest.schema!==course.schema||
   !Array.isArray(manifest.tasks)||!manifest.tasks.length)return ['采集协议、课程或版本不符'];
 const ids=new Set();
 for(const t of manifest.tasks){
   const s=course.sessions.find(x=>x.id===t.task);
   if(!s||ids.has(t.task)||s.subject?.name!==t.axis||s.subject?.strand!==t.strand||
      !course.subjects.some(pair=>pair.tasks.includes(t.task)&&pair.tasks.includes(t.pair)&&t.pair!==t.task))
     errors.push(t.task+' 采集维度、重复编号或配对不符');
   if(!Array.isArray(t.sources)||t.sources.join(',')!=='ui,engine'||![t.goal,t.readback,t.decision,t.variant,t.counter].every(x=>typeof x==='string'&&x.trim()))
     errors.push(t.task+' 缺少信源或反例');
   if(course.id!=='moon'||course.schema!=='club/moon/2'||!['E03:gate/1','E11:stage/1'].includes(t.task+':'+t.rule))errors.push(t.task+' 待读数适配器');
   ids.add(t.task);
 }
 return errors;
}
