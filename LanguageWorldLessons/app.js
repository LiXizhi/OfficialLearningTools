import {lessons, labels, facilities, activityForPage, askingTeacher} from './lessons.js';
import {openWorld, isLoopback} from './engine.js';
import {englishView,englishAction} from './english_view.js';

// A standalone OfficialLearningTools checkout can preview the worlds and sibling H5 decks.
// Only the course mounted under AIChat has the same-origin tutor bridge.
const inAIChat=new URL('.',import.meta.url).pathname.endsWith('/tools/OfficialLearningTools/LanguageWorldLessons/');
const {embedTutor}=inAIChat ? await import('./tutor.js') : {};

const ui=Object.fromEntries([...document.querySelectorAll('[id]')].map(el=>[el.id,el]));
ui.chat.hidden=!embedTutor;
const options=new URLSearchParams(location.search);
ui.engineChoice.hidden=!isLoopback(location.hostname);
if (['local','online'].includes(options.get('engine'))) ui.engine.value=options.get('engine');
let wantReal=options.get('realworld')!=='off';
const rooms=new Map();
let room, world, request, available, noticeTimer, busy=false, entering=false, voiceId='', speaking='', turn, queued='';
let lastActivity=Date.now(), awaySince=0, lastStatus=0;
const step=()=>room.lesson.route[room.stage];
const goal=()=>room.rentalStop || step()[1];
const live=()=>room?.status?.state==='running';
const paused=()=>room?.status?.state==='paused';
const touch=()=>{lastActivity=Date.now();};
const actorName=key=>room.lesson.names[key] || labels[key] || key;
const english=()=>room?.lesson===lessons.en;
const study=englishView(ui,{touch,notice,guide,replay(){
    const last=room.lastReply;
    if (!last || !voiceId || !live() || busy) return;
    speaking=last.role;
    call('speak',{voiceId,text:last.text,speaker:last.role}).catch(e=>{speaking='';notice(e.message);});
}});
function guide() {
    if (!english() || !room.guided || !room.position || paused()) return;
    const key=room.stage===8 ? (goal()===4?'B':'A') :
        [1,2].includes(room.stage)?'desk':room.stage===3?'meeting':room.role;
    world.visit(key);
}
function notice(message) {
    clearTimeout(noticeTimer);
    ui.notice.textContent=message;
    ui.notice.hidden=!message;
    if (message) noticeTimer=setTimeout(()=>ui.notice.hidden=true,6500);
}
function caption(who,text) {
    room.caption=[who,text];
    ui.actor.textContent=who;
    ui.line.textContent=text;
    ui.caption.hidden=!text;
    ui.caption.scrollTop=0;
    if (english()) controls();
}
function renderClock() {
    const s=room.status;
    const elapsed=(s?.seconds||0)+(live()?Math.floor((Date.now()-room.checkedAt)/1000):0);
    const remaining=Math.max(0,1500-elapsed);
    ui.timer.textContent=[Math.floor(remaining/60),remaining%60].map(n=>String(n).padStart(2,'0')).join(':');
    return remaining;
}
function controls() {
    const s=room.status;
    const done=['completed','ended','awaiting_memory'].includes(s?.state);
    ui.mode.textContent=done ? (s.state==='completed'?'已结课':'查看课堂记录') : paused()?'已暂停':live()?'1v1 上课中':'课件预览';
    ui.pause.hidden=!live();
    ui.pause.disabled=busy;
    ui.join.hidden=live() && (renderClock()>0 || room.reviewRequested);
    ui.join.textContent=busy ? '处理中…' : done ? '课堂记录' : paused() ? '继续上课' : live()?'课堂总结':
        !s ? (!embedTutor || available===false?'仅预览':'连接中…') : s.signedIn?'开始上课':'登录上课';
    ui.join.disabled=!s || busy || entering;
    ui.voice.textContent=voiceId?'关麦':'开麦';
    ui.voice.classList.toggle('live',!!voiceId);
    ui.voice.disabled=ui.lang.disabled=!live();
    const selfPractice=english() && !done && !live() && !paused();
    ui.help.disabled=!live() || busy;
    ui.send.disabled=(!live() && !selfPractice) || busy;
    ui.answer.disabled=!live() && (!selfPractice || busy);
    ui.answer.placeholder=live() ? (busy?'正在思考…':'对 '+actorName(room.role)+' 说…') : '连接私教后可打字或开麦';
    ui.previous.disabled=busy || paused() || room.stage===0 || done;
    ui.next.disabled=busy || paused() || room.stage===room.lesson.route.length-1 || done;
    ui.slidePrev.disabled=ui.previous.disabled;
    ui.slideNext.disabled=ui.next.disabled;
    ui.jump.disabled=!room.position || paused();
    ui.face.disabled=!room.position?.zone || paused() || (ui.face.dataset.role==='teacher' && room.position.guide!==[4,15,27,38][room.position.zone-1]);
    study.controls({live:live(),paused:paused(),busy,voice:voiceId,done});
    renderClock();
}
function route() {
    const [page,,title,task]=step();
    const stop=goal();
    const pos=room.position;
    const zone=pos?.zone;
    const target=[4,15,27,38][stop-1];
    ui.progress.textContent=(room.stage+1)+' / '+room.lesson.route.length;
    ui.topic.textContent=title;
    ui.prompt.textContent=task;
    ui.where.textContent='目的地 · '+room.lesson.stops[stop-1];
    ui.distance.textContent=!pos?'':zone===stop?'已到达':(pos.x<target?'向前 ':'往回 ')+Math.abs(target-pos.x)+' 格';
    [...ui.stops.children].forEach((li,i)=>li.classList.toggle('here',i+1===stop));
    ui.jump.textContent=zone===stop?'回到老师身边':'前往'+room.lesson.stops[stop-1];
    const cast=room.lesson.actions[zone-1]?.filter(k=>room.lesson.names[k]) || [];
    const focus=cast.includes(room.role)?room.role:cast[0]||'teacher';
    ui.face.dataset.role=focus;
    ui.face.textContent='近看 '+actorName(focus);
    ui.page.textContent=page;
    ui.slideLabel.textContent=room.lesson.level+' · 第 '+page+' 页';
    ui.actions.replaceChildren();
    if (zone && !paused()) for (const key of room.lesson.actions[zone-1]) {
        const button=document.createElement('button');
        button.textContent=english()?englishAction(key,room.selected):actorName(key);
        button.title=actorName(key);
        if (english() && facilities.includes(key)) button.setAttribute('aria-pressed',String(room.selected.includes(key)));
        button.dataset.action=key;
        button.onclick=()=>{touch();world.pick(key);};
        ui.actions.append(button);
    }
    if (room.lesson===lessons.en && page===8 && pos && !paused()) {
        const visit=document.createElement('button');
        visit.textContent=zone===4?'去看 A →':'去看 B →';
        visit.onclick=()=>{
            touch();
            room.rentalStop=zone===4?3:4;
            study.scene();
            route();
            if (room.guided) guide(); else world.jump();
        };
        ui.actions.append(visit);
    }
    const choices=room.selected.filter(k=>!room.lesson.names[k] &&
        (!english() || (page===4 && facilities.includes(k)) || (page===8 || page===9) && ['A','B'].includes(k))).map(actorName);
    ui.choices.textContent=choices.length?'已选　'+choices.join(' → '):'';
    controls();
}
async function slide() {
    study.stop();
    const page=step()[0];
    const path=room.lesson.id+'/slides/slide-'+String(step()[0]).padStart(2,'0')+'.html';
    const local='../LanguageTutorLessons/'+path;
    ui.board.hidden=false;
    const generation=room;
    const exists=await fetch(local,{method:'HEAD'}).then(r=>r.ok).catch(()=>false);
    if (room===generation && !ui.board.hidden && step()[0]===page) {
        ui.slide.src=exists?local:'https://cdn.keepwork.com/keepwork/cdn/LanguageTutorLessons/'+path;
    }
}
function changeStage(index) {
    if (index===room.stage || !room.lesson.route[index]) return;
    room.stage=index;
    room.rentalStop=0;
    room.role=step()[4] || 'teacher';
    room.displayRole=null;
    if (english() && (!busy || !turn?.done)) room.lastReply=null;
    room.helped=false;
    room.hinted=false;
    touch();
    awaySince=0;
    study.scene();
    route();
    guide();
    if (!ui.board.hidden) slide();
}
function observe(key) {
    if (paused()) return;
    touch();
    if (key==='board') return slide();
    if (!room.lesson.actions.flat().includes(key) && key!=='teacher') return;
    if (room.lesson.names[key]) room.role=key;
    else if (key==='coffee') room.role='Jenna';
    else if (key==='A' || key==='B') room.role='Jessica';
    else if (key.startsWith('photo')) room.role='student';
    else if (key.startsWith('clue')) room.role='curator';
    if (facilities.includes(key)) {
        room.role='teacher';
        room.selected=room.selected.filter(k=>facilities.includes(k) && k!==key).slice(-2);
    } else room.selected=room.selected.filter(k=>k!==key && !(['A','B'].includes(key) && ['A','B'].includes(k)));
    room.selected=[...room.selected,key].slice(-5);
    room.displayRole=null;
    if (english()) {
        study.scene(key);
        if (room.guided) world.face(key);
    }
    route();
    if (!live()) {
        if (english()) return;
        const sample=key.startsWith('photo')?
            '「'+actorName(key)+'」对葵来说意味着什么？试着用「にとって」说一句。':step()[3];
        caption('情境练习 · '+actorName(key),sample);
    } else {
        const ranking=facilities.includes(key) && room.selected.length<3;
        if (!busy && !ranking) say('', 'select');
        else notice('已选'+actorName(key)+(ranking?'，再选 '+(3-room.selected.length)+' 项':'，下一轮会带上这个选择。'));
    }
}
function mount() {
    world?.close();
    room.position=null;
    ui.loading.hidden=false;
    ui.loading.classList.remove('failed');
    ui.retry.hidden=true;
    ui.loadText.textContent='正在连接 WebParacraft…';
    ui.runtime.textContent='连接中…';
    ui.realWorld.disabled=true;
    ui.realWorld.classList.remove('unsupported');
    ui.realWorld.setAttribute('aria-pressed','false');
    ui.realWorld.textContent='写实模式';
    ui.realWorld.title='';
    let switching=false, first=true;
    const frame=document.createElement('iframe');
    frame.title='第一人称 3D 世界';
    frame.allow='autoplay; fullscreen; gamepad';
    ui.viewport.append(frame);
    world=openWorld(frame,room.lesson===lessons.ja,{
        engine:local=>ui.runtime.textContent=local?'本地 · 8088':'在线引擎',
        unconfirmedMode:()=>{switching=false;notice('画面切换尚未确认，正在检查场景');},
        display:(status,requested)=>{
            if (switching && requested===null) return;
            switching=false;
            const supported=status?.supported===true && status.mode>=0;
            const active=supported && status.mode>0 && status.models===1;
            ui.realWorld.disabled=!supported;
            ui.realWorld.classList.toggle('unsupported',!supported);
            ui.realWorld.setAttribute('aria-pressed',String(active));
            ui.realWorld.textContent=supported?'写实模式':'标准画面';
            ui.realWorld.title=!supported?'此引擎不支持写实市民，请使用新版 WebParacraft':
                active?'写实市民 · 自动模型已开启':'开启写实场景与市民';
            if (requested!==null && requested===active) wantReal=active;
            else if ((first && wantReal && !active) || requested!==null) {
                notice(supported?'引擎未能切换画面，请检查光影支持':ui.realWorld.title);
            }
            first=false;
        },
        loading:message=>ui.loadText.textContent=message,
        error:message=>{
            ui.loading.classList.add('failed');
            ui.loading.hidden=ui.retry.hidden=false;
            ui.loadText.textContent=message;
            ui.realWorld.disabled=true;
            room.position=null;
            route();
            if (live() && !busy) pause('场景已断开');
        },
        direction:()=>({stop:goal(),speaker:speaking,active:!paused() && !document.hidden}),
        position:(pos,events)=>{
            ui.loading.hidden=true;
            if (!room.position || pos.x!==room.position.x || pos.z!==room.position.z || pos.guide!==room.position.guide) {
                if (!room.position || pos.x!==room.position.x || pos.z!==room.position.z) touch();
                const arrival=!room.position;
                room.position=pos;
                route();
                if (arrival && room.stage!==0) guide();
            }
            events.forEach(observe);
        },
    },{engine:ui.engine.value,realWorld:wantReal});
    ui.realWorld.onclick=()=>{
        touch();
        ui.realWorld.disabled=switching=true;
        world.setRealWorld(ui.realWorld.getAttribute('aria-pressed')!=='true');
    };
}
function call(action,extra={}) {
    const s=room.status;
    return request(room.lesson.id,action,{convId:s?.convId,lessonId:s?.lessonId,...extra});
}
function receive(s) {
    if (s.course && s.course!==room.lesson.id) throw Error('课程已切换，请查看 AIChat');
    if (s.state==='running' && !live()) study.stop();
    room.status=s;
    room.checkedAt=Date.now();
    if (s.page && s.page!==step()[0]) changeStage(activityForPage(room.lesson.route,room.stage,s.page));
    if ((!live() || !s.signedIn) && voiceId) mute();
    if (s.boardError) notice('AIChat 白板打开失败，请检查课件连接');
    controls();
}
async function connect() {
    if (!room || !available || entering) return;
    entering=true;
    controls();
    const current=room;
    try {
        const s=await call('enter');
        if (current!==room) return;
        if (room.status && room.status.convId!==s.convId) notice('已打开新会话，原课堂请在 AIChat 中查看');
        receive(s);
    } catch(e) { if (room===current) notice(e.message); }
    finally {
        entering=false;
        if (room && current!==room) connect();
        else if (room) controls();
    }
}
async function refresh() {
    if (!room?.status || busy || entering) return;
    const current=room, previous=room.status;
    try {
        const s=await call('status');
        if (current===room && !busy && previous===room.status && s.convId===previous.convId) receive(s);
    } catch(e) {
        if (room===current && room.status===previous) {
            mute();
            notice(e.message);
            if (!live() && !paused()) {room.status=null;connect();}
        }
    }
}
async function command(action,detail={}) {
    if (busy) return false;
    busy=true;
    controls();
    try {
        const result=await call(action,detail);
        receive(result);
        if (action==='start' && (!result.lessonId || result.course!==room.lesson.id)) throw Error('课件未能启动，请查看 AIChat');
        return true;
    } catch(e) {
        notice(e.message);
        if (action==='start') ui.drawer.hidden=false;
        return false;
    } finally {
        busy=false;
        controls();
    }
}
async function advance(delta) {
    touch();
    const next=room.stage+delta;
    if (!room.lesson.route[next] || busy) return;
    if (live()) {
        quiet();
        if (!await command('page',{page:room.lesson.route[next][0]})) return;
    }
    changeStage(next);
    caption('','');
}
function onTurn(m) {
    if (!room || !turn || m.convId!==room.status?.convId || turn.ignore || typeof m.text!=='string') return;
    if (!turn.id && m.phase==='start' && m.turnId) turn.id=m.turnId;
    if (!m.turnId || m.turnId!==turn.id) return;
    if (m.phase==='error') {notice('回复中断，请打开 AIChat 查看');return;}
    if (m.phase!=='done' || !m.text || turn.done) return;
    turn.done=true;
    const text=m.text.replace(/\[WB[：:][^\]]*\]/giu,'').trim();
    if (!text) return;
    room.lastReply={role:turn.role,text};
    room.displayRole=turn.role;
    turn.reply=text;
    caption(actorName(turn.role),text);
    study.reply(text);
    speaking=turn.role;
    if (voiceId) call('speak',{voiceId,text,speaker:turn.role}).catch(e=>{speaking='';notice(e.message);});
    else setTimeout(()=>{if (turn?.id===m.turnId) speaking='';},2200);
}
function mute() {
    if (voiceId && room) call('mute',{voiceId}).catch(()=>{});
    voiceId=speaking=queued='';
    if (room) {room.listening='';controls();}
}
function quiet() {
    if (turn) turn.ignore=true;
    speaking='';
    if (voiceId) call('quiet',{voiceId}).catch(()=>{});
}
function listen() {
    touch();
    voiceId=crypto.randomUUID();
    controls();
    call('listen',{lang:ui.lang.value,voiceId}).catch(e=>{mute();notice(e.message);});
}
function onVoice(m) {
    if (!room || !voiceId || m.voiceId!==voiceId || m.convId!==room.status?.convId ||
        m.lessonId!==room.status.lessonId || !live()) return;
    if (m.kind==='quiet') {speaking='';return;}
    if (m.kind==='error') {mute();notice(m.text);return;}
    if (m.kind==='playback-error') return notice('朗读失败，请查看字幕');
    if (m.kind==='listening') {
        if (room.listening===voiceId) return;
        room.listening=voiceId;
        notice('麦克风已开启，说话即可打断');
        const last=room.lastReply;
        if (!busy && last && room.caption[1]===last.text) {
            speaking=last.role;
            call('speak',{voiceId,text:last.text,speaker:last.role}).catch(()=>{speaking='';});
        }
        return;
    }
    touch();
    if (m.kind==='interim') {
        if (turn) turn.ignore=true;
        caption('正在听…',m.text);
    } else if (m.kind==='answer') {
        caption('你',m.text);
        if (busy) {
            if (turn) turn.ignore=true;
            queued=(queued+' '+m.text).trim();
        } else say(m.text);
    }
}
async function say(text,action='say') {
    const start=action==='start';
    if (busy || (!start && !live()) || (action==='say' && !text)) return;
    touch();
    quiet();
    const requestedHint=action==='hint' || askingTeacher(text);
    const role=requestedHint || start || action==='review' ? 'teacher' : room.role;
    if (requestedHint) room.helped=true;
    const activity=room.stage,question=room.lastReply?.text,assisted=room.helped;
    room.displayRole=role;
    turn={role};
    const ok=await command(action,{speaker:role,zone:start?1:room.position?.zone||0,
        selected:start?[]:room.selected,stage:start?0:room.stage,text,help:requestedHint,afterHelp:room.helped && !requestedHint});
    if (ok && start) {
        room.stage=0;room.rentalStop=0;room.role='teacher';room.selected=[];
        room.helped=false;
        study.scene();
        route();
        if (room.position) {
            if (english() && room.guided) guide(); else world.jump();
        }
    }
    if (ok && !requestedHint && action==='say') {
        study.log(question,text,turn.reply,activity,assisted);
        room.helped=false;
        study.hints();
    }
    if (ok && action==='review') room.reviewRequested=true;
    touch();
    if (!ok && text) ui.answer.value=text;
    if (queued && live()) {
        const next=queued;
        queued='';
        if (ok) return say(next);
        ui.answer.value=next;
    }
}
async function pause(reason) {
    mute();
    quiet();
    const ok=await command('pause');
    if (ok) {route();notice(reason+'，继续时将回到当前问题');}
    return ok;
}
function enter(key) {
    if (room) return;
    if (!rooms.has(key)) rooms.set(key,{lesson:lessons[key],stage:0,role:'teacher',selected:[],caption:['','']});
    room=rooms.get(key);
    study.select(room);
    document.title=room.lesson.level+' · '+room.lesson.title;
    ui.home.hidden=true;
    ui.lesson.hidden=false;
    ui.answer.value=room.draft||'';
    ui.level.textContent=room.lesson.level;
    ui.title.textContent=room.lesson.title;
    ui.stops.replaceChildren(...room.lesson.stops.map(name=>{
        const li=document.createElement('li');li.title=name;return li;
    }));
    ui.lang.replaceChildren(new Option(key==='en'?'英语':'日语',room.lesson.lang),new Option('中文','zh-CN'));
    ui.loading.style.setProperty('--art','url('+(key==='en'?'city':'campus')+'.svg)');
    caption(...room.caption);
    touch();
    mount();
    route();
    if (!embedTutor) return;
    if (!request) {
        request=embedTutor(ui.tutor,onTurn,ok=>{
            available=ok;
            if (!room) return;
            if (!ok) {mute();room.status=null;controls();notice('此 AIChat 不支持场景教学，可以预览课件');}
            else connect();
        },onVoice);
    } else connect();
}
async function leave() {
    if (busy) {mute();return notice('麦克风已关闭，请等本轮回复结束再退出');}
    if (live() && !await pause('课堂已暂停')) return;
    mute();
    study.select(null);
    document.title='漫游课堂 · 1v1 语言私教';
    world.close();
    ui.lesson.hidden=ui.drawer.hidden=ui.board.hidden=true;
    ui.slide.removeAttribute('src');
    ui.home.hidden=false;
    room.draft=ui.answer.value;
    ui.answer.value='';
    room=turn=null;
    awaySince=0;
    notice('');
}
document.querySelectorAll('.trip').forEach(button=>button.onclick=()=>enter(button.dataset.key));
ui.leave.onclick=leave;
ui.retry.onclick=mount;
ui.showSlide.onclick=()=>{touch();if (ui.board.hidden) slide();else ui.board.hidden=true;};
ui.closeSlide.onclick=()=>{ui.board.hidden=true;touch();};
ui.chat.onclick=()=>{study.stop();ui.drawer.hidden=false;touch();};
ui.closeChat.onclick=()=>{ui.drawer.hidden=true;touch();room?.status?refresh():connect();};
ui.slideNext.onclick=ui.next.onclick=()=>advance(1);
ui.slidePrev.onclick=ui.previous.onclick=()=>advance(-1);
ui.jump.onclick=()=>{touch();world.jump();};
ui.face.onclick=()=>{touch();world.face(ui.face.dataset.role);};
ui.join.onclick=async()=>{
    touch();
    study.stop();
    if (paused()) {
        const ok=await command('resume');
        awaySince=0;
        if (ok && room.position && room.position.zone!==goal()) world.jump();
        route();
    }
    else if (live()) {await say('','review');controls();}
    else if (!room.status.signedIn) {ui.drawer.hidden=false;await command('login');}
    else if (room.status.state==='idle') {
        const draft=ui.answer.value;
        ui.answer.value='';
        await say('','start');
        if (!live() && !ui.answer.value) ui.answer.value=draft;
    }
    else ui.drawer.hidden=false;
};
ui.pause.onclick=()=>pause('已暂停');
ui.voice.onclick=()=>voiceId?mute():listen();
ui.lang.onchange=()=>{if(voiceId) listen();};
ui.help.onclick=()=>say('','hint');
ui.composer.onsubmit=e=>{
    e.preventDefault();
    if (busy) return;
    const text=ui.answer.value.trim();
    if (study.submit(text)) return;
    ui.answer.value='';
    say(text);
};
ui.answer.oninput=touch;
window.addEventListener('pagehide',()=>{study.stop();mute();});
matchMedia('(max-width:760px)').addEventListener('change',()=>{if (english()) guide();});
document.addEventListener('visibilitychange',()=>{
    if (document.hidden) study.stop();
    if (document.hidden && voiceId) mute();
});
if (['en','ja'].includes(options.get('lesson'))) enter(options.get('lesson'));
setInterval(()=>{
    if (!room || busy || entering) return;
    const now=Date.now();
    if (room.status && now-lastStatus>5500) {lastStatus=now;refresh();}
    if (!live()) return;
    if (!renderClock() && ui.join.hidden && !room.reviewRequested) controls();
    const zone=room.position?.zone;
    const offRoute=document.hidden || zone===0 || (zone && Math.abs(zone-goal())>1);
    if (offRoute) awaySince ||= now;
    else awaySince=0;
    if ((awaySince && now-awaySince>15000) || now-lastActivity>90000) {
        touch();awaySince=0;
        pause('离开路线或长时间未互动');
    } else if (!room.hinted && now-lastActivity>32000 && !speaking) {
        room.hinted=true;
        if (room.role!=='teacher' && !room.helped && !ui.answer.value && ui.drawer.hidden && ui.board.hidden) say('','hint');
        else notice('需要提示时可以点「问老师」，或者直接向老师求助。');
    }
},1000);
