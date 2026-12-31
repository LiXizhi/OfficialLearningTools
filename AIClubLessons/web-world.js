// Only the anonymous arrangement travels to Web Paracraft. No account, text or archive in the URL.
const pieces=['','home','tree','flower','shop','road','stall','flag'];
const layoutCode=g=>Array.from({length:100},(_,i)=>pieces.indexOf(g[i]||'')).join('');
let leaveWorld=()=>{};
const validPid=id=>typeof id==='string'&&/^[1-9]\d{0,11}$/.test(id);
function launchDesktop(pid){
    const a=document.createElement('a');
    a.href=validPid(pid)?'paracraft://cmd/loadworld '+pid:'paracraft://protocol="paracraft"';
    a.target='_blank';a.rel='noopener noreferrer';a.click();
    showMessage('已请求启动桌面版，若无响应请手动打开客户端。');
}
function launchProject(pid){
    if(!validPid(pid))return showMessage('请填入有效的世界编号');
    if(hosted)return request('project',{pid}).then(closeSheet).catch(e=>showMessage(e.message));
    const a=document.createElement('a');
    const url=new URL('https://webparacraft.keepwork.com/keepwork/online.html');
    url.searchParams.set('pid',pid);
    url.searchParams.set('cmdline','paracraft://'+encodeURIComponent('protocol="paracraft" themecolor="light" usertoken="" cmd/loadworld '+pid));
    a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.click();
}
function projectButtons(pid){
    return validPid(pid)?'<p>Paracraft 世界 #'+pid+'</p><div class="row"><button id="resume">在网页中继续</button><button id="native">桌面版打开</button></div>':'';
}
function bindProject(pid){
    if(!validPid(pid))return;
    $('#resume').onclick=()=>launchProject(pid);
    $('#native').onclick=()=>launchDesktop(pid);
}
function openVisit(code){
    code=code.split('.')[0];
    if(!/^[0-7]{100}$/.test(code)||code[pier]!=='5')return;
    const grid={};
    Array.from(code,(n,i)=>{if(+n)grid[i]=pieces[n]});
    state.grid=grid;refresh();
    enterWorld(grid);
}
$('#world').onclick=()=>{
    if(!started)return;
    modal('带着小镇去探险','<p>将当前布局变成可走进去的临时 3D 世界。首次启动需要联网。离开前请在 Paracraft 内另存，3D 改动不会自动写回。保存作品时可以关联世界编号。</p><div class="row"><button id="web" class="primary">进入 3D 世界</button><button id="desktop">启动桌面版</button></div>'+
        '<h3>我的世界</h3>'+(projectButtons(state.pid)||'<p>可在保存作品时填写个人世界编号。</p>')+
        '<h3>社团世界</h3><p>填入老师提供的在线世界编号。能否访问、编辑和继续联机由原世界权限与服务决定。</p><label>社团世界编号<input id="clubID" maxlength="12" inputmode="numeric" value="'+esc(state.clubId)+'"></label><div class="row"><button id="visitClub">记住并进入</button><button id="clearClub">忘记编号</button></div>');
    bindProject(state.pid);
    $('#visitClub').onclick=()=>{
        const pid=$('#clubID').value.trim();
        if(!validPid(pid))return showMessage('请填入数字世界编号');
        state.clubId=pid;persist();launchProject(pid);
    };
    $('#clearClub').onclick=()=>{state.clubId='';$('#clubID').value='';persist();showMessage('已忘记社团编号')};
    $('#web').onclick=()=>{
        if(embedded){
            const visit=crypto.randomUUID();
            if(connected)post('tool:club',{op:'watch',session,visit,week:state.week});
            const link=document.createElement('a');link.href=new URL('index.html#visit='+layoutCode(state.grid)+'.'+visit,location.href);
            link.target='_blank';link.rel='noopener noreferrer';link.click();
        }else enterWorld(state.grid);
        closeSheet();
    };
    $('#desktop').onclick=()=>launchDesktop();
};
$('#exitWorld').onclick=()=>leaveWorld();
function enterWorld(grid){
    leaveWorld();
    const url=new URL('https://webparacraft.keepwork.com/keepwork/online.html');
    url.searchParams.set('cmdline','paracraft://'+encodeURIComponent('protocol="paracraft" themecolor="light" usertoken=""'));
    const frame=document.createElement('iframe'), code=layoutCode(grid);
    const name='Club'+crypto.randomUUID().replaceAll('-',''), path='/temp/'+name+'/';
    const status=t=>$('#worldStatus').textContent=t;
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    let seq=0,closed=false,current;
    $('#worldPanel').hidden=false;$('#capture').disabled=true;
    frame.referrerPolicy='no-referrer';frame.allowFullscreen=true;frame.title='临时小镇';
    status('加载引擎中 · 3D 改动请在游戏中另存');
    function receive(e){
        const reply=e.data?.msgdata;
        if(e.origin===url.origin&&e.source===frame.contentWindow&&e.data?.msgname==='paracraft-cli-reply'&&current&&
            reply?.id===current.id&&reply.action===current.action)current.finish(reply);
    }
    window.addEventListener('message',receive);
    frame.src=url.href;$('#game').replaceChildren(frame);
    leaveWorld=()=>{
        closed=true;current?.finish();window.removeEventListener('message',receive);frame.remove();
        $('#worldPanel').hidden=true;leaveWorld=()=>{};
    };
    function rpc(action,params={},ms=1600){
        if(closed)throw Error('已离开');
        const id=name+'-'+(++seq);
        return new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>finish(),ms);
            function finish(r){
                clearTimeout(timer);current=null;
                if(r?.ok)resolve(r.result);else reject(Error('引擎未响应，请检查网络后重进'));
            }
            current={action,id,finish};
            frame.contentWindow.postMessage({is_paracraft_message:true,cmd:'PostMessage',paracraft_platform:'emscripten',
                filename:'emscripten',msgid:seq,msgname:'paracraft-cli',msgdata:{v:1,id,action,params}},url.origin);
        });
    }
    async function run(code){
        const r=await rpc('run_npl_code',{code},16000);
        if(!r?.ok||!r.result||r.result.problem)throw Error('未能进入小镇，仍可自由探索');
        return r.result;
    }
    async function boot(){
        for(let i=0;i<80;i++){
            try{await rpc('health');break}catch(e){if(closed||i===79)throw e}
        }
        status('正在创建临时世界');await wait(1800);
        const opened=await run('local G=MyCompany.Aries.Game;NPL.load("(gl)script/apps/Aries/Creator/Game/Login/CreateNewWorld.lua");'+
          'if ParaIO.DoesFileExist("temp/'+name+'/",true) then return {problem=true} end;'+
          'local p=G.MainLogin.CreateNewWorld.CreateWorld({worldname="'+name+'",title="Wind Isle",creationfolder="temp/",world_generator="superflat",seed="Walk",inherit_char=true,inherit_scene=true});'+
          'if p=="'+path.slice(0,-1)+'" then MyCompany.Aries.Creator.WorldCommon.OpenWorld(p,true) end;return {path=p}');
        if(opened.path!==path.slice(0,-1))throw Error('世界未创建，请重进');
        status('铺设街区中');
        const guard='local G=MyCompany.Aries.Game; local B=G.BlockEngine; local player=G.EntityManager.GetPlayer(); local path=GameLogic.GetWorldDirectory(); if not (GameLogic.IsStarted and player and path=="'+path+'") then return {waiting=true} end; ';
        for(let i=0;i<40;i++){
            await wait(i?650:2000);
            const result=await run(guard+'local layout="'+code+'"; '+townScript);
            if(!result.built)continue;
            status('WASD 移动 · 3D 改动请另存');$('#capture').disabled=false;
            $('#capture').onclick=async()=>{
                $('#capture').disabled=true;
                try{
                    const report=await run(guard+'if G.ClubLayout and G.ClubLayout.path==path then return {count=G.ClubLayout.changes()} end; return {}');
                    if(Number.isInteger(report.count)){
                        status('原有方块发生变化 · '+report.count+' 块');
                        if(!visiting){log('world','原有方块变动 '+report.count+' 块');persist()}
                        else if(typeof BroadcastChannel==='function'){
                            const id=location.hash.split('.')[1];
                            if(/^[a-f0-9-]{36}$/.test(id)){
                                const feed=new BroadcastChannel('club-'+id);
                                feed.postMessage(report.count);feed.close();
                            }
                        }
                    }else status('请回到临时世界');
                }catch(e){if(!closed)status(e.message)}finally{if(!closed)$('#capture').disabled=false}
            };
            return;
        }
        throw Error('小镇尚未就绪，请重进');
    }
    boot().catch(e=>{if(!closed)status(e.message)});
}
const townScript=`
local bx,by,bz=player:GetBlockPos()
local C=System.Core.Color
local places={}
local function box(x,y,z,w,h,d,c)
    local data=C.convert32_16(C.ToValue(c))
    for i=x,x+w-1 do for j=y,y+h-1 do for k=z,z+d-1 do
        B:SetBlock(bx+i,by+j,bz+k,10,data)
        places[i..":"..j..":"..k]={bx+i,by+j,bz+k}
    end end end
end
for n=0,99 do
    local x,z=(n%10-4)*6-3,(math.floor(n/10)-9)*6-3
    local item=layout:sub(n+1,n+1)
    box(x,-1,z,6,1,6,item=="5" and "#EFD197" or "#98C975")
    if item=="1" or item=="4" or item=="6" then
        local shop=item~="1"
        local color=item=="6" and "#F8BD49" or (shop and "#159D92" or "#DF6549")
        box(x+1,0,z+1,4,3,1,"#FFEDBF")
        for a=1,4,3 do box(x+a,0,z+2,1,3,3,"#FFEDBF") end
        if shop then box(x+2,0,z+4,2,1,1,color) end
        for a=0,5 do box(x+a,3,z,1,1,6,shop and a%2==0 and "#FFFFFF" or color) end
        if not shop then box(x+1,4,z+1,4,1,4,color) box(x+2,5,z+1,2,1,4,color) end
    elseif item=="2" then
        box(x+3,0,z+3,1,3,1,"#985533") box(x+2,3,z+2,3,3,3,"#27A571") box(x+3,6,z+3,1,1,1,"#A0CE50")
    elseif item=="3" then
        for a=1,4 do box(x+a,0,z+a,1,1,1,a%2==0 and "#FF9674" or "#FFFFAA") end
    elseif item=="7" then
        box(x+2,0,z+3,1,6,1,"#B8895A") box(x+3,4,z+3,3,2,1,"#FA6643")
    end
end
player:SetFacing(math.pi/2)
local cam=ParaCamera.GetAttributeObject()
cam:SetField("CameraRotY",math.pi/2)
cam:SetField("CameraLiftupAngle",0.32)
G.ClubLayout={path=path,changes=function()
    local count=0
    for _,p in pairs(places) do if B:GetBlockId(p[1],p[2],p[3])~=10 then count=count+1 end end
    return count
end}
return {built=true}`;

// The existing course remains in its opaque sandbox. Play runs in its own tab.
for(const week of ['03','11'])$('#moon'+week).onclick=()=>{
    const visit=crypto.randomUUID();
    if(connected&&hosted&&account)post('tool:club',{op:week==='03'?'moon-watch':'moon11-watch',session,visit});
    const link=document.createElement('a');
    link.href=new URL((week==='03'?'moon':'moon11')+'/index.html#'+visit,location.href);
    link.target='_blank';link.rel='noopener noreferrer';link.click();
};
