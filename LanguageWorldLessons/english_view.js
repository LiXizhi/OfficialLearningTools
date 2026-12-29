import {places,stops,roles,rehearsalQuestion,clue,practiceTurn,dictation,expressions,phrasePattern} from './english.js';
import {lessons,facilities} from './lessons.js';

const text=(tag,value)=>{
    const el=document.createElement(tag);
    el.textContent=value;
    return el;
};
const scenePhotos=['cover-office','fac-meeting','rp-coffee-break','office-modern'];

// Keep a single composer, caption node and voice control. Returning to N2
// restores the original layout, event handlers and draft.
export function englishView(ui,{touch,notice,replay,guide}) {
    let room,practice=false,level=0;
    const stage=ui.viewport.parentElement;
    function reveal(element) {
        if (!element.hidden) element.scrollIntoView({block:'nearest'});
    }
    const mic=dictation(draft=>{
        ui.answer.value=[ui.answer.value.trimEnd(),draft].filter(Boolean).join(' ').slice(0,ui.answer.maxLength);
        ui.answer.focus();
        touch();
    },active=>{
        ui.dictate.textContent=active?'停止听写':'语音输入';
        ui.dictate.setAttribute('aria-pressed',String(active));
    },notice);
    ui.dictate.onclick=()=>{touch();mic.toggle();};
    ui.replay.onclick=()=>{touch();replay();};
    ui.follow.onclick=()=>{
        touch();
        room.guided=!room.guided;
        ui.follow.textContent=room.guided?'自动带路':'自由探索';
        ui.follow.setAttribute('aria-pressed',String(room.guided));
        if (room.guided) guide();
    };
    const records=()=>practice?room.rehearsals:room.turns;
    const vocabulary=()=>practice?room.rehearsalWords:room.liveWords;
    function showLine(element,line) {
        if (!room || room.stage===10) {
            element.textContent=line;
            return;
        }
        const parts=line.split(phrasePattern);
        element.replaceChildren(...parts.map((part,i)=>{
            if (!(i%2)) return part;
            const button=text('button',part);
            button.className='phrase';
            button.title='查看词义并加入回顾';
            button.onclick=()=>{
                touch();
                const term=part.toLowerCase();
                const meaning=part+' · '+expressions[term];
                ui.meaning.hidden=!ui.meaning.hidden && ui.meaning.textContent===meaning;
                ui.meaning.textContent=meaning;
                reveal(ui.meaning);
                vocabulary().add(term);
                if (practice) room.rehearsal.assisted=true;
                else room.helped=true;
            };
            return button;
        }));
    }
    function reply(line) {
        if (!room) return;
        ui.meaning.hidden=true;
        ui.echo.hidden=true;
        showLine(ui.line,line);
        ui.dialogue.scrollTop=0;
    }
    function log(question,answer,reply,activity=room.stage,assisted=false) {
        if (!room || !answer) return;
        const list=records();
        list.push({question,answer,reply,activity,assisted});
        if (list.length>60) list.shift();
        ui.count.textContent=list.length;
    }
    ui.notes.onclick=()=>{
        mic.stop();
        touch();
        ui.scope.textContent=practice?'情境自练 · 只在本页保留，不计入 AI 课堂。':'本次课堂中的英语练习 · 完整对话可在 AIChat 查看。';
        ui.entries.replaceChildren();
        ui.vocab.replaceChildren(...Array.from(vocabulary(),term=>{
            const button=text('button',term);
            button.title='点一下回想词义';
            button.onclick=()=>{button.textContent=button.textContent===term ? term+' · '+expressions[term]:term;};
            return button;
        }));
        const list=records();
        if (!list.length) ui.entries.append(text('li','先用英语回答一个问题，再来回顾自己的表达。'));
        for (const entry of list.slice().reverse()) {
            const item=document.createElement('li');
            item.append(text('small',room.lesson.route[entry.activity][2]+(entry.assisted?' · 看过提示':'')));
            if (entry.question) item.append(text('p',entry.question));
            item.append(text('strong',entry.answer));
            if (entry.reply) item.append(text('p',entry.reply));
            ui.entries.append(item);
        }
        ui.journal.showModal();
        ui.entries.scrollTop=0;
    };
    ui.dismiss.onclick=()=>ui.journal.close();
    ui.carryOn.onclick=()=>{
        if (room.stage===room.lesson.route.length-1) ui.notes.click();
        else ui.next.click();
    };
    function hints(n=0) {
        level=n;
        ui.hint.hidden=!level;
        ui.hint.textContent=level?clue(room.stage,level):'';
        ui.clue.textContent=['给点提示','看关键词','收起提示'][level];
        ui.clue.setAttribute('aria-expanded',String(Boolean(level)));
    }
    ui.clue.onclick=()=>{
        touch();
        hints((level+1)%3);
        reveal(ui.hint);
        if (level) {
            if (practice) room.rehearsal.assisted=true;
            else room.helped=true;
        }
    };
    function scene(key) {
        if (!room) return;
        mic.stop();
        hints();
        room.rehearsal={question:rehearsalQuestion(room.stage,room.selected,key)};
        ui.feedback.hidden=true;
        ui.meaning.hidden=ui.echo.hidden=ui.carryOn.hidden=true;
        ui.feedback.textContent='';
        ui.dialogue.scrollTop=0;
        showLine(ui.question,room.rehearsal.question);
        const index=(room.rentalStop || room.lesson.route[room.stage][1])-1;
        ui.loading.style.setProperty('--photo','url("../LanguageTutorLessons/be-l8-workplace/assets/'+scenePhotos[index]+'.jpg")');
        [...ui.itinerary.children].forEach((li,i)=>{
            if (index===i) li.setAttribute('aria-current','step');
            else li.removeAttribute('aria-current');
        });
    }
    function select(current) {
        mic.stop();
        room=current?.lesson===lessons.en ? current : null;
        const english=Boolean(room);
        ui.lesson.classList.toggle('english',english);
        ui.itinerary.hidden=ui.conversation.hidden=ui.follow.hidden=!english;
        ui.topic.lang=english?'en':'ja';
        if (!room) {
            ui.caption.prepend(ui.actor);
            stage.insertBefore(ui.caption,ui.conversation);
            ui.lesson.append(ui.composer);
            ui.composer.prepend(ui.showSlide,ui.help);
            ui.composer.append(ui.lang,ui.voice);
            ui.lang.hidden=ui.voice.hidden=ui.help.hidden=false;
            ui.send.textContent='发送';
            ui.loadNote.textContent='首次进入需要下载 WebParacraft 引擎，可先打开课件。';
            return;
        }
        room.guided??=true;
        ui.who.append(ui.actor);
        room.rehearsals??=[];
        room.turns??=[];
        room.rehearsalWords??=new Set();
        room.liveWords??=new Set();
        ui.itinerary.replaceChildren(...stops.map(name=>text('li',name)));
        ui.follow.textContent=room.guided?'自动带路':'自由探索';
        ui.follow.setAttribute('aria-pressed',String(room.guided));
        ui.dialogue.prepend(ui.caption);
        ui.conversation.append(ui.composer);
        ui.support.prepend(ui.showSlide,ui.help);
        ui.support.append(ui.lang,ui.voice);
        ui.loadNote.textContent='可以先开口练习';
        scene();
    }
    function controls({live,done,busy,voice,paused}) {
        if (!room) return;
        practice=!live && !done && !paused;
        const local=practice && !busy;
        const card=room.rehearsal;
        const role=room.displayRole || room.role;
        const who=room.lesson.names[role] || 'Alex';
        if (practice) ui.mode.textContent='情境自练';
        ui.conversation.classList.toggle('waiting',busy);
        ui.conversation.dataset.role=role;
        ui.initial.textContent=who[0];
        ui.actor.textContent=!practice && ['你','正在听…'].includes(room.caption[0])?room.caption[0]:who;
        ui.identity.textContent=busy?'正在准备回复…':practice?(card.review?'情境自练 · 回看表达':card.transfer?'情境自练 · 换个场景再说一次':'情境自练 · '+roles[role])
            :paused?'课堂已暂停':done?'本节课已结束':roles[role]+(voice?' · 通话中':'');
        ui.question.hidden=!practice && (!live || Boolean(room.caption[1]));
        if (live && !ui.question.hidden && !busy) ui.identity.textContent='场景任务 · '+roles[role];
        ui.feedback.hidden=!practice || !card.tip;
        ui.carryOn.hidden=!practice || !card.review;
        ui.count.textContent=records().length;
        ui.dictate.hidden=!practice || !mic.supported;
        ui.dictate.disabled=!local;
        ui.lang.hidden=ui.voice.hidden=ui.help.hidden=!live;
        ui.clue.hidden=done || paused || (room.stage===10 && (!practice || !card.attempted));
        ui.clue.disabled=busy;
        ui.replay.hidden=!(voice && live && room.lastReply && room.caption[1]===room.lastReply.text);
        ui.replay.disabled=busy;
        ui.follow.disabled=paused;
        ui.send.textContent=practice?'练一下':'发送';
        if (practice) {
            ui.answer.placeholder='用英语回答…';
            if (!mic.supported) ui.answer.placeholder='用英语写下你的回答';
        }
    }
    function submit(answer) {
        if (!room || !practice) return false;
        if (!answer) return true;
        touch();
        mic.stop();
        const card=room.rehearsal;
        const {tip,next,review}=practiceTurn(room.stage,answer,room.selected,card.previous);
        log(card.question,answer,tip || next,room.stage,card.assisted);
        card.attempted=true;
        card.tip=tip;
        if (tip) card.assisted=true;
        ui.meaning.hidden=true;
        ui.echo.hidden=false;
        ui.echo.textContent='You · '+answer;
        ui.clue.hidden=false;
        ui.feedback.hidden=!tip;
        ui.feedback.textContent=tip || '';
        if (next) {
            card.previous=answer;
            hints();
            card.question=next;
            card.transfer=true;
            card.assisted=false;
            card.review=review;
            ui.carryOn.hidden=!review;
            ui.carryOn.textContent=room.stage===room.lesson.route.length-1?'回顾今天的表达 →':'下一项练习 →';
            showLine(ui.question,next);
            ui.identity.textContent=review?'情境自练 · 回看表达':'情境自练 · 换个场景再说一次';
            ui.answer.value='';
        }
        ui.answer.focus();
        if (tip) reveal(ui.feedback);
        else ui.dialogue.scrollTop=0;
        return true;
    }
    return {select,controls,scene,submit,log,hints,reply,stop:mic.stop};
}

export function englishAction(key,selected) {
    const rank=facilities.includes(key)?selected.filter(k=>facilities.includes(k)).indexOf(key)+1:0;
    return (rank?rank+' · ':'')+(places[key] || key);
}
