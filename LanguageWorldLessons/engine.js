// WebParacraft's CLI is a separate protocol from the AIChat host bridge.
const localShell='http://127.0.0.1:8088/npl/webparacraft/keepwork/local.html';
const onlineShell='https://webparacraft.keepwork.com/keepwork/online.html';
const commandLine='paracraft://'+encodeURIComponent('protocol="paracraft" themecolor="light" usertoken=""');

export const isLoopback=hostname=>['localhost','127.0.0.1','[::1]'].includes(hostname);

// Probe only the known NPLRuntimeUnified shell. A public demo must never try
// to connect to a visitor's disk server, even when the query string requests it.
export async function chooseEngine(preference,hostname,request=fetch) {
    let local=false;
    if (isLoopback(hostname) && preference!=='online') {
        try {
            const res=await request(localShell,{credentials:'omit',redirect:'error',cache:'no-store',
                signal:AbortSignal.timeout(1600)});
            local=res.ok && (await res.text()).includes('src/local_disk_fs.js');
        } catch { /* Offline or inaccessible local server. */ }
    }
    if (preference==='local' && !local) throw Error('本地引擎不可用，请启动 NPLRuntimeUnified 的 Web 服务（8088）或选择在线引擎');
    const url=new URL(local ? localShell : onlineShell);
    if (local) url.searchParams.set('searchpath','script/');
    url.searchParams.set('cmdline',commandLine);
    return {local,url};
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const actors = new Set(['teacher','Jessica','Jenna','student','parent','curator']);
const picks = new Set(['desk','library','meeting','lounge','games','cafeteria','coffeeArea','nursing','coffee','A','B',
    'photo1','photo2','photo3','clue1','clue2','clue3','review',...actors]);
const goals = [4,15,27,38];

export function openWorld(frame, campus, callbacks, {engine='auto',realWorld=true}={}) {
    let origin='', modeChange=null, focus='';
    const name = 'LangWalk' + crypto.randomUUID().replaceAll('-', '');
    const path = '/temp/' + name + '/';
    const requests = new Map();
    let closed=false, seq=0, latest=0, jump=false, pick='';
    function receive(event) {
        const {msgname, msgdata} = event.data || {};
        if (!origin || event.origin!==origin || event.source!==frame.contentWindow || msgname!=='paracraft-cli-reply') return;
        const req=requests.get(msgdata?.id);
        if (req && req.action===msgdata.action) req.end(msgdata);
    }
    window.addEventListener('message',receive);
    function rpc(action, params={}, timeout=7500) {
        if (closed) throw Error('已离开场景');
        return new Promise((resolve,reject)=>{
            const id=name+'-'+(++seq);
            const timer=setTimeout(()=>end(null),timeout);
            function end(reply) {
                clearTimeout(timer);
                requests.delete(id);
                if (!reply) return reject(Error('WebParacraft 未响应'));
                if (!reply.ok) return reject(Error('引擎未开放课堂控制'));
                resolve(reply.result);
            }
            requests.set(id,{end,action});
            frame.contentWindow.postMessage({is_paracraft_message:true,cmd:'PostMessage',paracraft_platform:'emscripten',
                filename:'emscripten',msgid:seq,msgname:'paracraft-cli',msgdata:{v:1,id,action,params}},origin);
        });
    }
    async function npl(code) {
        const response=await rpc('run_npl_code',{code},15000);
        if (!response?.ok || !response.result) throw Error('场景脚本未完成，请重新进入');
        if (response.result.problem) throw Error(response.result.problem);
        return response.result;
    }
    async function boot() {
        const {local,url}=await chooseEngine(engine,location.hostname);
        if (closed) return;
        callbacks.engine(local);
        origin=url.origin;
        frame.src=url.href;
        const source=await fetch('./district.lua');
        if (!source.ok) throw Error('找不到场景文件');
        const district=await source.text();
        for (let i=0;i<90;i++) {
            try { await rpc('health',{},1700); break; }
            catch (e) { if (closed || i===89) throw e; }
        }
        callbacks.loading('正在创建独立的临时世界');
        await wait(1800);
        const opened=await npl('local G=MyCompany.Aries.Game;'+
            'NPL.load("(gl)script/apps/Aries/Creator/Game/Login/CreateNewWorld.lua");'+
            'if ParaIO.DoesFileExist("temp/'+name+'/",true) then return {problem="世界重名"} end;'+
            'local p=G.MainLogin.CreateNewWorld.CreateWorld({worldname="'+name+'",title="'+(campus?'Campus':'Office')+
            '",creationfolder="temp/",world_generator="superflat",seed="Walk",inherit_char=true,inherit_scene=true});'+
            'if p=="'+path.slice(0,-1)+'" then MyCompany.Aries.Creator.WorldCommon.OpenWorld(p,true) end;return {path=p}');
        if (opened.path!==path.slice(0,-1)) throw Error('无法创建临时世界');
        callbacks.loading('正在布置街区与市民');
        for (let i=0;i<40;i++) {
            await wait(i===0 ? 2000 : 600);
            const built=await npl('local expected="'+path+'"; local campus='+campus+'; local realWorld='+Boolean(realWorld)+';\n'+district);
            if (built.built && built.session===path) return;
            if (!built.waiting) break;
        }
        throw Error('世界未能就绪');
    }
    async function tick() {
        while (!closed) {
            const {stop,speaker,active}=callbacks.direction();
            const args=[goals[stop-1]||4, actors.has(speaker)?'"'+speaker+'"':'""',
                Boolean(active), jump, picks.has(pick)?'"'+pick+'"':'nil',
                modeChange===null?'nil':modeChange, actors.has(focus)?'"'+focus+'"':'nil'];
            const requested=modeChange;
            modeChange=null;
            focus='';
            jump=false;
            pick='';
            const data=await npl('local w=MyCompany.Aries.Game.LanguageWalk; if w and w.path==GameLogic.GetWorldDirectory() '+
                'and w.path=="'+path+'" then return w.update('+args.join(',')+') end; return {problem="已离开课程世界"}');
            if (data.session!==path || closed) return;
            const events=[];
            if (Array.isArray(data.events)) for (const e of data.events) {
                if (Number.isInteger(e.seq) && e.seq>latest && (picks.has(e.key)||e.key==='board')) {
                    latest=e.seq;
                    events.push(e.key);
                }
            }
            callbacks.display(data.display,requested);
            callbacks.position(data,events);
            await wait(document.hidden ? 1500 : 350);
        }
    }
    boot().then(tick).catch(e=>{if (!closed) callbacks.error(e.message);});
    return {
        jump(){jump=true; focus='';},
        face(role){if (actors.has(role)) {focus=role; jump=false;}},
        setRealWorld(enabled){modeChange=Boolean(enabled);},
        pick(key){if (picks.has(key)) pick=key;},
        close(){
            closed=true;
            window.removeEventListener('message',receive);
            for (const req of requests.values()) req.end(null);
            frame.remove();
        },
    };
}
