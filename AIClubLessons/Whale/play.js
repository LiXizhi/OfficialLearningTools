import {openScene,pause} from '../moon/world.js';

const el = id => document.getElementById(id);
const frame = document.querySelector('iframe');
const dialog = document.querySelector('dialog');
const steps = [];
const observation = `
local x,y,z=player:GetBlockPos()
return {x=x-19200,y=y-128,z=z-19200,door=B:GetBlockId(19219,131,19229)}`;

async function source(file) {
    const r = await fetch(file);
    if (!r.ok) throw Error('未找到 '+file);
    return r.text();
}
function locationOf({x,y,z}) {
    if(y < -35) return '云海';
    if(z > 90) return '浮岛邮局';
    if(y > 13 && z <= 22) return x < -60 ? '鲸尾' : x > 45 ? '观景台' : '鲸背小镇';
    if(y >= 0 && y < 10 && x >= 12 && x <= 26 && z >= 6 && z <= 18) return '鲸腹柜台';
    if(y >= 0 && y < 10 && x >= 15 && x <= 23 && z >= 28 && z <= 49) return '水幕栈道';
    return '探索途中';
}
async function observe(scene) {
    let previous = '';
    while (true) {
        await pause(900);
        if(document.hidden) continue;
        const r = await scene.run(observation);
        if(r.waiting || ![r.x,r.y,r.z,r.door].every(Number.isInteger)) break;
        const place = locationOf(r);
        const state = place+' · 水幕中央'+(r.door===0?'可通行':'有方块');
        if (state !== previous) {
            steps.push({time:new Date().toISOString(),state});
            if(steps.length>300) steps.shift();
            previous = state;
            el('hint').textContent = place+'　｜　'+({
                浮岛邮局:'点击游戏，用 W 走上栈桥尽头的金色踏板。',
                鲸背小镇:'跟着地上的金线，到钟楼下楼梯。',
                鲸腹柜台:'给狐狸送信。踩金砖开门，向水幕外走。',
                水幕栈道:'穿环后试着跑回邮局。最远的红砖会把你送回起点。'
            }[place]||'找一处你想改变的地方。');
        }
    }
    el('hint').textContent = '已离开原世界，足迹记录已停止。';
}
async function launch() {
    el('start').disabled = true;
    const stage = text => el('hint').textContent=text;
    try {
        const [build,install,flight,skill]=await Promise.all(['build.lua','install.lua','flight.lua','SKILL.md'].map(source));
        document.querySelector('main').hidden=true;
        el('game').hidden=false;
        const scene=await openScene(frame,stage,'WhaleMail');
        for(let i=0;i<45;i++){
            await pause(i?600:3200);
            const r=await scene.run(build);
            if(r.waiting) continue;
            if(!r.built) throw Error('未能放置鲸身');
            stage('正在安装飞行与水幕机关…');
            const ready=await scene.run(install.replace('-- FLIGHT',()=>flight));
            if(!ready.power || !ready.size) throw Error('机关未通电');
            const meta=await scene.run('local f=ParaIO.open(path.."SKILL.md","w");if not f:IsValid() then return {written=false} end;f:WriteString([==[\n'+skill+']==]);f:close();return {written=true}');
            if(!meta.written) el('guide').textContent='手册 · 缺少 AI 说明';
            frame.focus();
            observe(scene).catch(()=>stage('连接中断，已暂停记录。请先保存当前世界。'));
            return;
        }
        throw Error('世界启动超时');
    } catch {
        if(el('game').hidden) el('status').textContent='请通过本地 HTTP 服务打开，或下载世界包。';
        else stage('启动未确认。请检查网络，刷新重试或在首页下载世界包。');
    }
}
el('start').onclick=launch;
el('guide').onclick=()=>dialog.showModal();
el('back').onclick=()=>{dialog.close();frame.focus()};
el('record').onclick=()=>{
    const lines=steps.map(s=>'- '+s.time+' '+s.state);
    const text=['# 我的巨鲸世界 · 探索足迹','仅记录位置和水幕抽样状态，不推断本人贡献。','','我改了什么？','','再试时有什么不同？','',...lines].join('\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
    a.download='巨鲸世界-探索足迹.md';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
