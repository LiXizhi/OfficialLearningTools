// Dedicated disposable Web Paracraft world. No user text is evaluated in NPL.
const origin='https://webparacraft.keepwork.com';
const build=`
local x,y,z=player:GetBlockPos()
local C=System.Core.Color
local function tile(dx,dy,dz,color)
    local data=color and C.convert32_16(C.ToValue(color)) or 0
    B:SetBlock(x+dx,y+dy,z+dz,color and 10 or 0,data)
end
local function box(a,b,c,w,h,d,color)
    for i=a,a+w-1 do for j=b,b+h-1 do for k=c,c+d-1 do tile(i,j,k,color) end end end
end
local teal="#116869"
local ink="#234465"
local gold="#FFBB43"
local cream="#FFF0BD"
box(-15,-1,-26,31,1,32,"#669C80")
box(-3,-1,-26,7,1,32,"#EBD2A1")
for side=-1,1,2 do
    box(side*4,-1,-26,1,1,32,cream)
    for i=1,5 do
        local k=-i*5+2
        box(side*8,0,k,1,4,1,"#874B3C")
        box(side*8-1,3,k-1,3,3,3,teal)
        box(side*8,6,k,1,1,1,"#69BB83")
        box(side*5,0,k,1,2,1,ink)
        box(side*5,2,k,1,1,1,gold)
    end
    box(side*3-1,0,-13,3,6,3,teal)
    box(side*3-1,0,-11,3,1,1,ink)
    box(side*3,1,-11,1,4,1,"#3E9590")
    box(side*3,3,-10,1,1,1,gold)
    box(side*3-2,5,-14,5,1,5,ink)
    box(side*3-1,6,-13,3,1,3,"#E9664F")
    tile(side*3,7,-12,gold)
    box(side*9-4,0,-12,9,2,1,teal)
end
box(-3,5,-12,7,1,1,ink)
box(-2,6,-12,5,1,1,gold)
box(-2,4,-12,5,1,1,teal)
box(-1,-1,-15,3,1,2,"#FFD351")
local function door(open)
    for i=-1,1 do for j=0,3 do
        if open then tile(i,j,-12,nil) else tile(i,j,-12,j==2 and gold or "#C44E46") end
    end end
end
local function report()
    local air=0
    local solid=0
    for i=-1,1 do for j=0,3 do
        local id=B:GetBlockId(x+i,y+j,z-12)
        if id==0 then air=air+1 elseif id==10 then solid=solid+1 end
    end end
    local px,py,pz=player:GetBlockPos()
    return {air=air,solid=solid,dx=px-x,dy=py-y,dz=pz-z}
end
G.Moon03={path=path,read=report,step=function(beat,when)
    if beat<0 then door(false)
    elseif beat==when then door(true) end
    for i=1,3 do tile((i-2)*2,5,-11,i<=beat and gold or "#577081") end
    return report()
end}
player:SetFacing(math.pi/2)
local cam=ParaCamera.GetAttributeObject()
cam:SetField("CameraRotY",math.pi/2)
cam:SetField("CameraLiftupAngle",0.21)
return G.Moon03.step(-1,0)`;
export const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function openScene(frame,stage,lesson){
 const whale=lesson==="WhaleMail";
 const name=(whale?'WhaleMail':'Moon')+crypto.randomUUID().replaceAll('-',''),path='/temp/'+name+'/';
 const url=new URL('/keepwork/online.html',origin);
 url.searchParams.set('cmdline','paracraft://'+encodeURIComponent('protocol="paracraft" themecolor="light" usertoken=""'));
 let seq=0;
 function rpc(action,params={},ms=1800){
    const id=name+'-'+(++seq);
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>finish(),ms);
      function finish(reply){
        clearTimeout(timer);window.removeEventListener('message',receive);
        if(reply?.ok)resolve(reply.result);else reject(Error('引擎未确认，请检查网络或重开世界'));
      }
      function receive(e){
        const r=e.data?.msgdata;
        if(e.origin===origin&&e.source===frame.contentWindow&&e.data?.msgname==='paracraft-cli-reply'&&r?.id===id&&r.action===action)finish(r);
      }
      window.addEventListener('message',receive);
      frame.contentWindow.postMessage({is_paracraft_message:true,cmd:'PostMessage',paracraft_platform:'emscripten',
        filename:'emscripten',msgid:seq,msgname:'paracraft-cli',msgdata:{v:1,id,action,params}},origin);
    });
 }
 async function run(code){
   const r=await rpc('run_npl_code',{code},whale?90000:15000);
   if(!r?.ok||!r.result||r.result.problem)throw Error('世界未就绪或已切换，停止取证');
   return r.result;
 }
 frame.src=url.href;
 for(let i=0;i<65;i++){try{await rpc('health');break}catch(e){if(i===64)throw e}}
 stage('正在创建临时世界');await pause(1800);
 const created=await run('local G=MyCompany.Aries.Game;NPL.load("(gl)script/apps/Aries/Creator/Game/Login/CreateNewWorld.lua");'+
   'if ParaIO.DoesFileExist("temp/'+name+'/",true) then return {problem=true} end;'+
   'local p=G.MainLogin.CreateNewWorld.CreateWorld({worldname="'+name+'",title="'+(whale?"Whale Mail":"Moon Fair")+'",creationfolder="temp/",world_generator="superflat",seed="Walk",inherit_char=true,inherit_scene=true});'+
   'if p=="'+path.slice(0,-1)+'" then MyCompany.Aries.Creator.WorldCommon.OpenWorld(p,true) end;return {path=p}');
 if(created.path!==path.slice(0,-1))throw Error('未能创建独立世界');
 stage(whale?'正在搭建鲸背小镇':'正在搭建游园会现场');
 const guard='local G=MyCompany.Aries.Game;local B=G.BlockEngine;local player=G.EntityManager.GetPlayer(); local path=GameLogic.GetWorldDirectory();if not (GameLogic.IsStarted and player and path=="'+path+'") then return {waiting=true} end; ';
 return {name,run:code=>run(guard+code)};
}
export async function openWorld(frame,stage){
 const {name,run}=await openScene(frame,stage);
 const check='if not (G.Moon03 and G.Moon03.path==path) then return {problem=true} end;return G.Moon03.';
 for(let i=0;i<40;i++){
   await pause(i?620:2100);
   const r=await run(build);
   if(r.waiting)continue;
   if(r.solid!==12)throw Error('门洞未闭合，无法确认开门结果');
   return {name,async probe(beat,when){
     if(beat!==undefined&&(![-1,0,1,2,3].includes(beat)||![0,1,2,3].includes(when)))throw Error('节拍错误');
     const result=await run(check+(beat===undefined?'read()':'step('+beat+','+when+')'));
     if(!['air','solid','dx','dy','dz'].every(k=>Number.isInteger(result[k])))throw Error('无法核实门洞或角色位置');
     return result;
   }};
 }
 throw Error('世界尚未就绪，请重新进入');
}
