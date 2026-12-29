(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const lessons = window.festivalClasses;
    const channel = 'aichat.external-tool.v1';
    const embedded = parent !== window;
    const stages = ['观察','比较','动手试一试','小布米求助','换个条件','离开前想一想'];
    // Only the dedicated classroom viewer owns the route in guided mode.
    if (embedded && location.hash === '#garden/1' &&
        new URLSearchParams(location.search).get('guided') === 'garden' && window.startGardenGuide) {
        window.startGardenGuide(channel, lessons.find(row => row.id === 'garden'), stages);
        return;
    }
    const entry = /^#(route|shadow|beat|poster)\/1$/.exec(location.hash);
    if (embedded && entry && new URLSearchParams(location.search).get('guided') === 'projection' && window.startGardenGuide) {
        window.startGardenGuide(channel, lessons.find(row => row.id === entry[1]), stages);
        return;
    }
    let lesson, page=1, activity, origin, pin=false, compose=false;
    const states=new Map();
    function send(type, args={}) {
        if(embedded && origin)parent.postMessage({channel,type,...args},origin);
    }
    function setButtons(){
        $('ask').hidden=!(compose && lesson && page===4);
        $('expand').hidden=embedded||!document.fullscreenEnabled;
    }
    // The viewer grants optional pin and composer actions. Never send the
    // teacher's private plan or the answers in visible-page context.
    function announce(){
        if(embedded && lesson)parent.postMessage({channel,type:'tool:ready',capabilities:['tool-context']},origin||'*');
        if(pin)send('tool:always-on-top',{enabled:Boolean(lesson)});
    }
    addEventListener('message',event=>{
        if(!embedded || event.source!==parent || event.data?.channel!==channel ||
            event.origin==='null' || ![location.origin,'https://keepwork.com','https://cdn.keepwork.com'].includes(event.origin))return;
        const msg=event.data;
        if(msg.type==='host:always-on-top-support'){
            origin=event.origin;pin=msg.supported===true;compose=msg.composeSendSupported===true;
            setButtons();
            if(pin && lesson)send('tool:always-on-top',{enabled:true});
        }else if(msg.type==='host:get-tool-context' && lesson && event.origin===origin){
            const [title,question,task]=lesson.pages[page-1];
            const context=['《'+lesson.title+'》 '+lesson.grade+lesson.subject+' 第 '+page+' 页',title,question,task,activity.describe(),
                page===4?'请用小布米的第一人称说出本页疑问，等学生解释。':''].filter(Boolean).join('\n');
            send('tool:tool-context',{requestId:msg.requestId,context,pageNo:page,totalPages:lesson.pages.length,
                courseTitle:lesson.title,lessonPlanUrl:new URL(lesson.id+'/lesson-plan.md',location.href).href,
                pageMode:page===4?'roleplay':'lecture',...(page===4?{robotRole:lesson.role}:{})});
        }
    });
    $('ask').onclick=()=>{
        if(!compose||!lesson||page!==4)return;
        const question=lesson.pages[page-1][1];
        send('tool:compose-send',{requestId:'festival-'+Date.now(),text:'请小布米扮演'+lesson.role+'，逐字照读这一个问题，读完就停，不加前后缀：“'+question+'”'});
    };
    lessons.forEach(row=>{
        const entry=document.createElement('div');
        entry.className='entry';
        const select=document.createElement('a');
        select.href='#'+row.id+'/1';
        const subject=document.createElement('span');
        subject.textContent=row.grade+' · '+row.subject;
        const name=document.createElement('strong');
        name.textContent=row.title+' →';
        select.append(subject,name);
        entry.append(select);
        for(const [title,file] of [['下载教案','lesson-plan.md'],['下载 PPT',row.id+'.pptx']]){
            const a=document.createElement('a');a.href=row.id+'/'+file;
            a.textContent=title;a.download=file;
            a.setAttribute('aria-label',row.title+'，'+title);entry.append(a);
        }
        $('choices').append(entry);
    });
    function goto(n){if(lesson && n>0 && n<=lesson.pages.length)location.hash=lesson.id+'/'+n;}
    function render(reset=false){
        activity?.stop();activity=null;
        const [id,number]=location.hash.slice(1).split('/');
        lesson=lessons.find(l=>l.id===id);
        $('library').hidden=Boolean(lesson);$('room').hidden=!lesson;
        setButtons();
        if(!lesson){
            document.title='校园艺术节 · 小布米探究课';announce();return;
        }
        page=Math.max(1,Math.min(lesson.pages.length,parseInt(number,10)||1));
        setButtons();
        const [title,question,task]=lesson.pages[page-1];
        document.title=lesson.title+' · '+title;
        $('label').textContent=lesson.subject+' · '+lesson.title;
        $('stage').textContent=stages[page-1];
        $('heading').textContent=title;$('question').textContent=question;$('task').textContent=task;
        const key=id+'/'+page;
        if(reset||!states.has(key))states.set(key,{});
        activity=window.createActivity(id,page,states.get(key));
        $('prev').disabled=page===1;
        $('next').textContent=page===lesson.pages.length?'选课':'下一页';
        $('pages').replaceChildren();
        lesson.pages.forEach(([label],i)=>{
            const b=document.createElement('button');b.textContent=i+1;
            if(i+1===page)b.setAttribute('aria-current','page');
            b.setAttribute('aria-label','第 '+(i+1)+' 页，'+label);b.onclick=()=>goto(i+1);
            $('pages').append(b);
        });
        if(!reset){scrollTo(0,0);announce();}
    }
    $('prev').onclick=()=>goto(page-1);
    $('next').onclick=()=>page===lesson.pages.length?location.hash='home':goto(page+1);
    $('reset').onclick=()=>render(true);
    $('expand').onclick=async()=>{
        try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
        catch{$('expand').hidden=true;}
    };
    document.onfullscreenchange=()=>{$('expand').textContent=document.fullscreenElement?'退出全屏':'全屏';};
    window.addEventListener('keydown',event=>{
        if(!lesson||event.defaultPrevented||event.altKey||event.metaKey||event.ctrlKey||event.isComposing||
            event.target.closest('input,select,textarea,[contenteditable]'))return;
        const delta={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[event.key];
        if(delta){event.preventDefault();if(!event.repeat)goto(page+delta);}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)activity?.stop();});
    addEventListener('pagehide',()=>{
        activity?.stop();
        if(pin)send('tool:always-on-top',{enabled:false});
    });
    addEventListener('pageshow',e=>{if(e.persisted)announce();});
    addEventListener('hashchange',()=>render());
    render();
})();
