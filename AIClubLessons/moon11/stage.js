import {openScene,pause} from '../moon/world.js';

// The twelve indicator blocks are the sampled output. The separate stop flag
// marks the boundary after the last beat, not the start of that beat.
const build=`
local x,y,z=player:GetBlockPos()
local C=System.Core.Color
local function put(a,b,c,t)
  B:SetBlock(x+a,y+b,z+c,t and 10 or 0,t and C.convert32_16(C.ToValue(t)) or 0)
end
local function box(a,b,c,w,h,d,t)
  for i=a,a+w-1 do for j=b,b+h-1 do for k=c,c+d-1 do put(i,j,k,t) end end end
end
local dark="#23244D"
local gold="#FFB738"
local red="#BC345D"
local ink="#151933"
local cream="#FFE4A2"
box(-20,-1,-34,41,1,45,dark)
box(-2,-1,-16,5,1,22,red)
box(-18,0,-24,37,18,2,ink)
box(-10,0,-22,21,1,8,"#70515D")
box(-10,1,-21,21,12,1,dark)
for i=-9,9 do for j=2,10 do
 if (i*7+j*3)%17==1 then put(i,j,-20,cream) end
end end
for i=-4,4 do for j=-4,4 do
 if i*i+j*j<=14 and (i-2)*(i-2)+(j-1)*(j-1)>10 then put(i,j+6,-19,gold) end
end end
for side=-1,1,2 do
  box(side*14,0,-23,1,11,33,dark)
  box(side*10-2,0,-18,5,11,3,red)
  for i=-2,2,2 do box(side*10+i,0,-15,1,11,1,"#842C55") end
  box(side*10-2,3,-15,5,1,2,gold)
  box(side*7,0,-16,1,12,1,gold)
  for i=1,5 do
    box(side*6-1,0,-14+i*3,4,1,2,"#563254")
    box(side*6-1,1,-15+i*3,4,1,1,red)
    put(side*3,0,-14+i*3,gold)
  end
end
box(-13,11,-18,27,2,2,red)
box(-13,10,-15,27,1,1,gold)
box(-13,13,-19,27,1,3,ink)
box(-3,1,-18,7,1,3,ink)
local colors={"#FFD564","#FF80AC","#61D7FC"}
local function step(tick,stop,cue,color)
  local on=tick>=cue
  for i=0,5 do
    for row=0,1 do
      local xx=i*2-5
      local yy=row*8+1
      put(xx,yy,-15,on and colors[color] or nil)
      put(xx,yy,-16,ink)
    end
  end
  put(0,9,-15,tick==stop and cream or nil)
  for i=1,5 do put(i-3,1,-14,i<=tick and tick<stop and cream or ink) end
  for i=-5,5 do put(i,0,-14,on and colors[color] or dark) end
  for i=-1,1 do for j=2,5 do
    local mask=(j==5 and i==0) or (j==4 and i==0) or j==3 or (j==2 and i~=0)
    put(i,j,-14,on and mask and (j==5 and cream or colors[color]) or nil)
  end end
  local count=0
  for i=0,5 do for row=0,1 do
    local id=B:GetBlockId(x+i*2-5,y+row*8+1,z-15)
    if id==10 then count=count+1 elseif id~=0 then return {problem=true} end
  end end
  return {lights=count,stopped=B:GetBlockId(x,y+9,z-15)==10}
end
G.Moon11={path=path,step=step}
player:SetFacing(math.pi/2)
local cam=ParaCamera.GetAttributeObject()
cam:SetField("CameraRotY",math.pi/2)
cam:SetField("CameraLiftupAngle",0.04)
return step(0,4,4,1)`;
export async function theatre(frame,stage){
 const {name,run}=await openScene(frame,stage);
 for(let i=0;i<40;i++){
   await pause(i?650:2000);
   const res=await run(build);
   if(res.waiting)continue;
   if(res.lights!==0||res.stopped)throw Error('舞台初始读数不符');
   return {name,async step(tick,duration,choice){
      const stop=duration+1,when={second:2,third:3,silence:stop}[choice.cue],color=['gold','pink','blue'].indexOf(choice.color)+1;
      if(![3,5].includes(duration)||!Number.isInteger(tick)||tick<0||tick>stop||!color||!Number.isInteger(when))throw Error('无效的灯光选择');
      const r=await run('if not G.Moon11 or G.Moon11.path~=path then return {problem=true} end;return G.Moon11.step('+[tick,stop,when,color].join(',')+')');
      if(typeof r.stopped!=='boolean'||!Number.isInteger(r.lights)||r.lights<0||r.lights>12)throw Error('引擎回读缺失');
      return {tick,lights:r.lights,stopped:r.stopped};
   }};
 }
 throw Error('舞台未就绪');
}
