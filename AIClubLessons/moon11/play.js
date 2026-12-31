import {theatre} from './stage.js';
import {pause} from '../moon/world.js';
import {envelope,trial,emit,commit,evaluate} from '../../../classroom-library/club_capture.js';
import {source,labels} from '../../../classroom-library/club_layers.js';
const $=s=>document.querySelector(s),state=t=>$('#state').textContent=t,saved=t=>$('#saved').textContent=t;
const visit=location.hash.slice(1);
const channel=/^[0-9a-f-]{36}$/.test(visit)&&typeof BroadcastChannel==='function'?new BroadcastChannel('moon11-'+visit):null;
let capture,scene,busy=false,hint=false,raw='',sound,waiting,queue=Promise.resolve();
const choices={length:'3',color:'gold',cue:null};
const rows=['length','color','cue'];
function choicesUI(){
 for(const name of rows)for(const b of $('#'+name).children){
   b.disabled=busy;
   b.setAttribute('aria-pressed',String(choices[name]===b.dataset.value));
 }
 $('#play').disabled=busy||!scene||!choices.cue||capture?.revision>=20;
}
function track(n){$('#beats').innerHTML='<i></i>'.repeat(n)}
track(3);
for(const name of rows)$('#'+name).onclick=e=>{
 const b=e.target.closest('button');
 if(!b||busy)return;
 choices[name]=b.dataset.value;
 if(name==='length')track(Number(choices.length));
 choicesUI();
};
$('#hint').ontoggle=()=>{hint||=$('#hint').open};
$('#notes').onclick=()=>$('dialog').showModal();
$('#close').onclick=()=>$('dialog').close();
$('#download').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'text/markdown;charset=utf-8'}));
 a.download='M11-最后一声鼓-'+capture.id+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
function advertise(){channel?.postMessage({kind:'ready'})}
if(channel){
 channel.onmessage=({data})=>{
  if(data?.kind==='capability'&&data.version===1)$('#syncRow').hidden=false;
  if(data?.kind==='ack'&&data.rev===waiting?.rev)waiting.done(data.confirmed);
 };
 advertise();
}
function sync(packet){
 if(!channel||!$('#sync').checked||!packet?.revision)return;
 const rev=packet.revision;
 saved('同步中…');
 queue=queue.then(()=>new Promise(resolve=>{
   if(!$('#sync').checked){resolve();return}
   function done(count){
     clearTimeout(timer);waiting=null;
     if(count!==3){
       $('#sync').checked=false;$('#sync').disabled=true;
       saved((['未确认写入','仅确认第三层','仅确认第三、二层'][count]||'同步结果未知')+' · 请核对');
     }else if(rev===capture.revision)saved('三层已读回 · v'+rev);
     resolve();
   }
   const timer=setTimeout(()=>done(-1),60000);
   waiting={rev,done};channel.postMessage({kind:'capture',rev,capture:packet});
 }));
}
$('#sync').onchange=()=>sync(capture);
// Brief non-musical drum hit. The final light cue follows the decay, not the strike.
function hit(){
 try{
 const t=sound.currentTime,o=sound.createOscillator(),v=sound.createGain();
 o.frequency.setValueAtTime(145,t);o.frequency.exponentialRampToValueAtTime(48,t+.17);
 v.gain.setValueAtTime(.36,t);v.gain.exponentialRampToValueAtTime(.001,t+.31);
 o.connect(v).connect(sound.destination);o.start();o.stop(t+.32);
 }catch{}
}
$('#play').onclick=async()=>{
 if(busy||!scene||!choices.cue||capture.revision>=20)return;
 busy=true;choicesUI();$('#hint').open=false;
 const n=Number(choices.length),choice={cue:choices.cue,color:choices.color};
 const a=trial(capture.revision+1,n,hint?'hint':'unknown',choice);
 try{sound??=new AudioContext();sound.resume().catch(()=>{})}catch{}
 track(n);
 try{
   for(let tick=0;tick<=n+1;tick++){
     if(tick)await pause(tick===n+1?490:620);
     if(tick>0&&tick<=n){hit();$('#beats').children[tick-1].className='on'}
     state(tick===0?'拉起幕布…':tick===n+1?'鼓声停止':'第 '+tick+' 拍');
     const r=await scene.step(tick,n,choice);
     emit(a,'probe',r);
   }
   emit(a,'feedback');
 }catch{emit(a,'interrupt')}
 try{
   capture=commit(capture,a);
   const result=evaluate(capture).rows.at(-1);
   const msg=result.pass===null?'读数不完整，暂不判断。':result.pass?'鼓声停了，灯才亮。':'灯已经亮了，鼓还在响。';
   state(msg);
   const li=document.createElement('li');
   li.textContent='第 '+capture.revision+' 版 · '+n+' 拍 · '+labels[choice.cue]+'亮灯　'+msg;$('#trace').prepend(li);
   raw=source(capture);$('pre').textContent=raw;$('#notes').disabled=false;
   try{sessionStorage.setItem('moon11:'+capture.id,raw);saved('本局记录 · v'+capture.revision)}catch{saved('临时预览')}
   sync(capture);
   $('#play').textContent=capture.revision<20?'再演一次':'已保留 20 版';
 }catch{state('本轮无法核实，原记录仍保留。')}
 finally{busy=false;choicesUI()}
};
try{
 const spec=await (await fetch('../SkyPost/design/Capture.json')).json();
 const task=spec.tasks.find(t=>t.task==='E11');
 if(task?.rule!=='stage/1'||task.axis!=='英语'||task.pair!=='E03'||task.goal!==$('blockquote').textContent)throw Error('任务口径不一致');
 scene=await theatre($('iframe'),state);
 capture=envelope({...spec,...task},crypto.randomUUID(),scene.name,navigator.webdriver?'automation':'play');
 choicesUI();advertise();state('看看导演的便条，选一个亮灯时机。');
}catch(e){state(e.message+'。请刷新重试。')}
