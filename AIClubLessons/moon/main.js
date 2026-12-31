import {openWorld,pause} from './world.js';
import {parseNote,resultOf,markdown,appendRun} from './record.mjs';
// A standalone copy without AIChat still keeps its original gate record.
const captureAdapter=await import('../../../classroom-library/club_capture.js').catch(()=>null);
const $=s=>document.querySelector(s), stage=text=>$('#state').textContent=text;
const button=$('#try'),input=$('#note'),stamp=()=>new Date().toISOString();
const visit=location.hash.slice(1);
const channel=/^[0-9a-f-]{36}$/.test(visit)&&typeof BroadcastChannel==='function'?new BroadcastChannel('moon03-'+visit):null;
const doc={mode:navigator.webdriver?'automation':'play',id:crypto.randomUUID(),at:stamp(),runs:[]};
let world,md='',pasted=false,hint=false,playing=false,revision=0,queue=Promise.resolve(),audio;
const saved=text=>$('#saved').textContent=text;
const status=()=>{if(channel)channel.postMessage({kind:'ready'})};
let pending;
if(channel){
 channel.onmessage=({data:m})=>{
   if(m?.kind==='capability'&&m.available===true)$('#syncRow').hidden=false;
   if(m?.kind==='ack'&&m.rev===pending?.rev)pending?.done(m.ok===true);
 };
 status();
}
function save(){
 doc.updated=stamp();
 if(captureAdapter)doc.capture=captureAdapter.gateCapture(doc,parseNote);
 md=markdown(doc);
 $('pre').textContent=md;$('#report').disabled=false;
 let local='已生成 · 本页';
 try{sessionStorage.setItem('moon03:'+doc.id,md);local='已生成 · 本次会话'}catch{}
 saved(local);
 if(!channel||!$('#sync').checked||$('#syncRow').hidden)return;
 const rev=++revision,body=md;
 saved('同步中…');
 queue=queue.then(()=>new Promise(resolve=>{
   const timer=setTimeout(()=>done(false),15000);
   function done(ok){
     clearTimeout(timer);pending=null;
     if(!ok){$('#sync').checked=false;$('#sync').disabled=true;saved('未确认同步，请下载')}
     else if(rev===revision)saved('已存入第二大脑');
     resolve();
   }
   if(!$('#sync').checked){resolve();return}
   pending={rev,done};channel.postMessage({kind:'save',rev,body});
 }));
}
$('#report').onclick=()=>$('dialog').showModal();
$('#close').onclick=()=>$('dialog').close();
$('#download').onclick=()=>{
 const a=document.createElement('a');a.download='M03-听铃开门-'+doc.id+'.md';
 a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
};
$('#hint').ontoggle=()=>{hint||=$('#hint').open};
input.onpaste=()=>{pasted=true};
$('#sync').onchange=()=>{if(md&&$('#sync').checked)save()};
function bell(){
 if(!audio)return;
 const oscillator=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime;
 oscillator.frequency.value=880;volume.gain.setValueAtTime(.12,t);volume.gain.exponentialRampToValueAtTime(.001,t+.4);
 oscillator.connect(volume).connect(audio.destination);oscillator.start();oscillator.stop(t+.42);
}
let watching=null;
async function watch(run){
 const deadline=Date.now()+45000;
 let previous=null,edge=null;
 while(watching===run&&Date.now()<deadline){
   await pause(180);
   if(watching!==run)return;
   if(document.hidden){previous=null;edge=null;continue}
   const p=await world.probe();
   if(watching!==run)return;
   if(p.air!==12)return;
   const inside=Math.abs(p.dx)<=1&&p.dy>=-1&&p.dy<=2;
   if(!inside||!previous||Math.abs(previous.z-p.dz)>3||p.dz>previous.z)edge=null;
   const point={x:p.dx,y:p.dy,z:p.dz,at:stamp()};
   if(inside&&previous&&previous.z>=-11&&previous.z<=-9&&p.dz<=-12&&previous.z-p.dz<=3)edge=previous;
   if(edge&&p.dz<=-13){
     run.passage={gateZ:-12,from:edge,to:point};save();stage('穿过大门了！可以继续逛，也可以再试一张纸条。');return;
   }
   previous=inside?point:null;
 }
}
$('form').onsubmit=async e=>{
 e.preventDefault();
 if(!world||playing)return;
 const note=input.value.trim(),when=parseNote(note);
 if(when===null){stage('守门人没读懂这句话。可以换个说法，或看看句型。');return}
 if(doc.runs.length>=20){stage('本局已留存 20 版，请下载后另开一局。');return}
 playing=true;button.disabled=input.disabled=true;watching=null;
 try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
 const run={id:'T'+(doc.runs.length+1),at:stamp(),note,paste:pasted,hint,steps:[]};
 try{
   for(let beat=-1;beat<=3;beat++){
     if(beat>0){await pause(640);bell();await pause(420)}
     else if(beat===0)await pause(400);
     const s=await world.probe(beat,when);
     run.steps.push({beat,air:s.air,solid:s.solid,at:stamp()});
     document.querySelectorAll('i').forEach((l,i)=>l.classList.toggle('on',beat>i));
     stage((beat>0?'第 '+beat+' 声铃':'铃声还没响')+' · '+(s.air===12?'门开了':'门还关着'));
   }
 }catch{run.interrupted=true}
 appendRun(doc,run);save();
 const result=resultOf(run),label=!result?'未能核实门洞，请检查世界':result.match?'第三声铃后开门，刚刚好！':'开早了，试试改一改纸条。';
 stage(label);const item=document.createElement('li');item.textContent=note+' · '+label;$('#runs').append(item);
 input.disabled=button.disabled=playing=false;button.textContent='重新关门，再试一次';
 if(result){watching=run;watch(run).catch(()=>{if(watching===run)stage('已保留试运行，无法继续查看通行。')})}
};
try{
 world=await openWorld($('iframe'),stage);
 doc.world=world.name;button.disabled=false;stage('大门已关好，等你的留言。');status();
}catch(e){stage(e.message+'。请刷新页面再试。')}
