// Six activities, with separate prediction and answer frames. The parent owns
// the current step. Adjustments are kept per step until replay or restart.
window.startGardenGuide = function startGardenGuide(channel, lesson, stages) {
    'use strict';
    const $ = id => document.getElementById(id);
    const controls = $('controls'), demo = $('demo');
    const garden=lesson.id==='garden';
    const steps = garden ? [
        {page:1, widths:[2]},
        {page:2, widths:[2,4]}, {page:2, widths:[2,4], reveal:true},
        {page:3, widths:[3]},   {page:3, widths:[5], reveal:true, table:true},
        {page:4, widths:[1,5]}, {page:4, widths:[1,5], reveal:true},
        {page:5, widths:[5]},   {page:5, widths:[4], reveal:true},
        {page:6, widths:[2,3]}, {page:6, widths:[2,3], reveal:true},
    ] : festivalSteps(lesson.id);
    document.documentElement.classList.add(garden?'garden-guide':'festival-guide');
    document.documentElement.dataset.topic=lesson.id;
    $('library').hidden = true;
    $('room').hidden = false;
    let origin, sessionId, english, activity, step = -1, explore = false, blocked = true;
    const t = (zh, en) => english ? en : zh;
    const metres = n => n + t(' 米',' m');
    const sqm = n => n + t(' 平方米',' m²');
    const letter = i => i ? t('乙','B') : t('甲','A');
    const validId = id => typeof id === 'string' && id.length > 0 && id.length <= 256;
    const edits = new Map();
    const acknowledgements = new Map();
    function trusted(source) {
        if (source === 'https://keepwork.com' || source === 'https://cdn.keepwork.com') return true;
        if (source === 'null') return false;
        try {
            const url = new URL(source);
            const local = hostname => ['localhost','127.0.0.1','[::1]'].includes(hostname);
            return local(url.hostname) && local(location.hostname) && url.port === location.port &&
                /^https?:$/.test(url.protocol) && url.protocol === location.protocol;
        } catch { return false; }
    }
    function post(type, payload) {
        parent.postMessage({channel,type,sessionId,lessonId:lesson.id,...payload}, origin);
    }
    window.addEventListener('message', event => {
        const msg = event.data;
        if (event.source !== parent || msg?.channel !== channel || !validId(msg.sessionId)) return;
        if (!garden && msg.lessonId!==lesson.id) return;
        if (msg.type === 'host:init' && msg.guidedVersion === 1 && trusted(event.origin)) {
            if (origin && origin !== event.origin) return;
            if (sessionId !== msg.sessionId) {
                sessionId = msg.sessionId;
                origin = event.origin;
                english = msg.locale === 'en';
                document.documentElement.lang = english ? 'en' : 'zh-CN';
                document.title = garden?t(lesson.title,'How large can the flower bed be?'):lesson.title;
                step = -1;
                blocked = true;
                activity?.stop?.();
                activity = null;
                demo.replaceChildren();
                controls.replaceChildren();
                acknowledgements.clear();
                edits.clear();
            }
            post('tool:ready',{capabilities:[garden?'garden-guide-v1':'lesson-stage-v1']});
            return;
        }
        if (!origin || event.origin !== origin || msg.sessionId !== sessionId ||
            msg.type !== 'host:tool-command' || !validId(msg.requestId)) return;
        const {requestId} = msg;
        if (acknowledgements.has(requestId)) {
            post('tool:command-result', acknowledgements.get(requestId));
            return;
        }
        if (msg.command !== (garden?'garden.show':'lesson.show') || !Number.isInteger(msg.step) || !steps[msg.step] ||
            (!garden && steps[msg.step].page!==msg.page) ||
            typeof msg.explore !== 'boolean' || typeof msg.blocked !== 'boolean') {
            post('tool:command-result',{requestId,ok:false});
            return;
        }
        blocked = msg.blocked;
        if (msg.intent==='restart') edits.clear();
        if (msg.intent==='replay') edits.delete(msg.step);
        if (step !== msg.step || explore !== msg.explore || !edits.has(msg.step)) {
            step = msg.step;
            explore = msg.explore;
            activity?.stop?.();
            const {page,widths,reveal,state,prompt} = steps[step];
            $('room').dataset.page=String(page);
            $('room').dataset.step=String(step);
            $('room').classList.toggle('free',explore);
            const model = edits.get(step) || (garden ?
                {n:widths[0],reveal:!!reveal} : JSON.parse(JSON.stringify(state||{})));
            const fresh = !edits.has(step);
            // Direct edits belong to this teaching step. The optional sandbox
            // starts with a copy and leaves the class comparison intact.
            if(!explore)edits.set(step,model);
            const activeModel=explore?structuredClone(model):model;
            activity = window.createActivity(lesson.id,page,activeModel,garden?present:undefined);
            if (fresh && prompt && !garden && !explore) $('value').textContent=prompt;
        }
        const reply = {requestId,ok:true,step,page:steps[step].page,explore};
        if(garden)reply.context=activity.describe();
        acknowledgements.set(requestId,reply);
        if (acknowledgements.size > 128) acknowledgements.delete(acknowledgements.keys().next().value);
        post('tool:command-result', reply);
    });
    const pressed = new Set();
    window.addEventListener('pointerdown', e=>pressed.add(e.pointerId),true);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
        window.addEventListener(type,e=>pressed.delete(e.pointerId),true);
    window.addEventListener('blur',()=>pressed.clear());
    const keys = [' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Enter','Escape'];
    window.addEventListener('keydown', e => {
        if (!activity || document.hidden || e.defaultPrevented || e.isComposing ||
            e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
        // A held confirm key should not repeatedly toggle or resize the bed.
        // Device ownership affects keyboard input only, never the touch controls.
        if ((blocked || e.repeat || pressed.size) && (e.key === 'Enter' || e.key === ' ') &&
            e.target.closest?.('button')) e.preventDefault();
        if (blocked || !keys.includes(e.key)) return;
        if (explore ? e.key !== 'Escape' : e.target.closest?.('input:not([type=range]),select,textarea,a,[contenteditable]')) return;
        if (['Enter',' '].includes(e.key) && e.target.closest?.('button:focus-visible')) return;
        e.preventDefault();
        if (!pressed.size && !e.repeat) post('tool:guide-key', {key:e.key});
    });
    if(garden)new ResizeObserver(() => activity?.paint()).observe(demo);
    window.addEventListener('pagehide',()=>activity?.stop?.());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)activity?.stop?.();});

    function festivalSteps(id) {
        const path=(page,directions,prompt)=>{
            const route=[page===6?[4,3]:[0,0]];
            for(const c of directions){
                const [x,y]=route.at(-1);
                route.push([x+Number(c==='E')-Number(c==='W'),y+Number(c==='N')-Number(c==='S')]);
            }
            return {page,state:{path:route},prompt};
        };
        const shadow=(page,n,reveal=true,d=60,prompt='')=>({page,state:{n,d,reveal},prompt});
        const poster=(page,bg,ink,large,prompt)=>({page,state:{bg,ink,large},prompt});
        switch(id){
            case 'route':return [
                path(1,'','先找北方，再找校门和礼堂。'),
                path(2,'EEEE','每段 50 米，沿着路数一数。'),
                path(2,'EEEE','4 × 50 = 200 米'),
                path(3,'EEN','向东 2 段、向北 1 段到花圃。'),
                path(3,'EENEENN','再向东 2 段、向北 2 段，共 200 米。'),
                path(4,'EENEENN','包括起点，一共 8 个路口。'),
                path(4,'EENEENN','8 个路口连成 7 段，7 × 50 = 350 米。'),
                path(5,'','红叉表示这段路封闭。'),
                path(5,'NEEEENN','向北 1 段、向东 4 段、向北 2 段，共 350 米。'),
                path(6,'','从礼堂出发，经花圃回校门。'),
                path(6,'SSWWWWS','向南 2 段、向西 4 段、向南 1 段。')
            ];
            case 'shadow':return [
                shadow(1,30,false),shadow(2,30,false,60,'灯到幕 60 厘米。纸偶高 6 厘米。'),
                shadow(3,20,false),shadow(3,20),shadow(3,30,false),shadow(3,30),shadow(3,40,false),shadow(3,40),
                shadow(4,40,true,60,'离灯 20、30、40 厘米时，影高依次是 18、12、9 厘米。'),
                shadow(5,25,false,60,'要让影子变成纸偶的两倍高。'),shadow(5,30),
                shadow(6,30,true,60),shadow(6,30,true,70,'灯到幕 70 厘米，影高 14 厘米。纸偶位置没变。')
            ];
            case 'poster':return [
                poster(1,0,1,0,'三秒后转过身，说出刚才看到的信息。'),
                poster(2,0,1,0,'只有字的颜色不同。'),
                poster(3,1,1,0,'深绿底、深色字'),poster(3,1,0,0,'深绿底、白字'),
                poster(4,0,0,0,'浅黄底、白字'),poster(4,0,1,0,'浅黄底、深色字'),
                poster(5,0,1,0,'原来的字号'),poster(5,0,1,1,'只放大开演时间。'),
                poster(6,1,0,1,'保持距离不变，记录两次试读的结果。')
            ];
            case 'beat':return [
                '每一拍都一样长。','手停，脚尖继续点拍。','把安静移到第二拍。','休止也要留出完整的一拍。',
                '试一试连续休止两拍。','第二小节只拍第一下，心里继续数到四。'
            ].map((prompt,i)=>({page:i+1,prompt}));
        }
    }

    function present({state,measure,maxWidth}) {
        const route = steps[step];
        const table = route.table && !explore;
        const path = route.page === 5;
        let decrease, increase, sizeLabel, show, context;
        {
            function adjust(delta) {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.change = delta;
                button.textContent = delta < 0 ? '−' : '+';
                button.setAttribute('aria-label', delta < 0 ? t('宽减少一米','Decrease width by one metre') :
                    t('宽增加一米','Increase width by one metre'));
                button.onclick = () => {
                    state.n = Math.min(maxWidth, Math.max(1, state.n + delta));
                    paint();
                };
                return button;
            }
            decrease = adjust(-1);
            increase = adjust(1);
            sizeLabel = document.createElement('span');
            show = document.createElement('button');
            show.type = 'button';
            show.onclick = () => {state.reveal = !state.reveal; paint();};
            controls.append(decrease,sizeLabel,increase,show);
        }
        function paint() {
            const plots = [measure(), ...route.widths.slice(1).map(n=>measure(n))];
            const visible = plots.map((plot,i) =>
                (plots.length > 1 ? letter(i)+' ' : '') + metres(plot.length) + ' × ' + metres(plot.width) +
                (state.reveal ? ' = ' + sqm(plot.area) : ''));
            const fence = t('围栏 ','Fence ') + metres(plots[0].perimeter);
            const scale = path ? t('宽 ≤ 4 米','Width ≤ 4 m') : t('每格 1 平方米','1 m² per square');
            const list = table ? Array.from({length:maxWidth}, (_,i) => measure(i+1)) : [];
            if (table) visible.push(list.map(row => row.length+' × '+row.width+' = '+sqm(row.area)).join(' · '));
            context = [t(stages[route.page-1], 'Activity '+route.page), fence, scale, ...visible].join(' · ');
            {
                sizeLabel.textContent = t('宽 ','Width ') + metres(state.n);
                decrease.disabled = state.n <= 1;
                increase.disabled = state.n >= maxWidth;
                show.textContent = state.reveal ? t('隐藏面积','Hide area') : t('看面积','Show area');
                show.setAttribute('aria-pressed',String(state.reveal));
            }
            demo.setAttribute('role','img');
            demo.setAttribute('aria-label',context);
            draw(plots, state.reveal, fence, scale, path, list);
        }
        paint();
        return {paint, describe:() => context};
    }

    // One physical grid scale for both beds, even on a tall screen.
    function draw(plots,reveal,fence,scale,path,list) {
        const w = demo.clientWidth, h = demo.clientHeight;
        if (!w || !h) return;
        const pair = plots.length === 2, table = list.length > 0;
        const f = Math.max(14, Math.min(52, w*.045, h*.069 + 4));
        const pad = f*.55, titleY = f*1.02;
        const header = f*2.08;
        let body = meadow(w,h,f);
        body += label(w/2,titleY,fence+'   ·   '+scale,f,'#214b38');
        const space = {x:pad,y:header,w:w-pad*2,h:h-header-pad};
        const stacked = w/h < 1.07;
        if (table) {
            const box = {...space};
            if (stacked) {
                box.h = Math.min(space.h*.43, f*11);
                space.h -= box.h + pad;
                box.y = space.y+space.h+pad;
            } else {
                box.w = Math.min(space.w*.46, f*14);
                space.w -= box.w + pad;
                box.x = space.x + space.w + pad;
            }
            body += records(box,list,f);
        }
        const rotate = !pair && !table && !path && space.h > 1.1*space.w;
        const shapes = plots.map(p => ({...p, cols:rotate?p.width:p.length, rows:rotate?p.length:p.width}));
        const row = pair && !stacked;
        const col = pair && stacked;
        const wide = !pair && !table && !path && reveal && w/h>2.4;
        const caption = pair || reveal;
        const left = f*2.65, right = f*.35;
        const top = f*1.75;
        const bottom = caption && !wide ? f*2.0 : f*.47;
        const gap = pair ? f*.8 : 0;
        const width = space.w - (row ? gap+2*(left+right) : left+right) - (wide ? f*7.5 : 0);
        const height = space.h - (col ? gap+2*(top+bottom) : top+bottom);
        const span = (key,sum) => sum ? shapes[0][key]+shapes[1][key] : Math.max(...shapes.map(p=>p[key]));
        const totalRows = path ? 5 : span('rows',col);
        const unit = Math.max(1,Math.min(width/span('cols',row),height/totalRows));
        const dw = width - span('cols',row)*unit, dh = height - totalRows*unit;
        let x0 = space.x + (row ? dw/4 : dw/2), y0 = space.y + (col ? dh/4 : dh/2);
        shapes.forEach((plot,i)=>{
            const x = x0 + left + (row ? 0 : (span('cols',false)-plot.cols)*unit/2);
            const y = y0 + top + (col ? 0 : (span('rows',false)-plot.rows)*unit/2);
            const gw = plot.cols*unit, gh = (path ? totalRows : plot.rows)*unit;
            body += bed(x,y,plot.cols,plot.rows,unit,f,path);
            const title = [pair ? letter(i) : '', reveal ? sqm(plot.area) : ''].filter(Boolean).join('   ');
            if (title) {
                const cx = wide ? x+gw+f*4 : x+gw/2;
                const cy = wide ? y+gh/2 : y+gh+f*1.18;
                body += label(cx,cy,title,1.12*f,reveal?'#954320':'#33573c');
            }
            if (row) x0 += gw + left + right + gap + dw/2;
            if (col) y0 += gh + top + bottom + gap + dh/2;
        });
        demo.innerHTML = '<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
    }

    function label(x,y,words,size,ink='#214b38',weight=700) {
        return '<text x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="middle" '+
            'font-weight="'+weight+'" font-size="'+size+'" fill="'+ink+'">'+words+'</text>';
    }
    function records(box,rows,f) {
        const size = Math.min(f,box.w/10.8,box.h/8.5);
        const x = box.x + box.w/2 - size*5.2;
        const y = box.y + box.h/2 - size*3.55;
        const thin = '#406346';
        let result = label(x+2.5*size,y,t('长 × 宽 (米)','Sides (m)'),size*.83,thin)+
            label(x+8*size,y,t('面积 (平方米)','Area (m²)'),size*.83,thin);
        rows.forEach((plot,i)=>{
            const cy = y+(i+1)*size*1.42;
            const color = i===4 ? '#954320' : '#214b38';
            result+='<path d="M'+x+' '+(cy-size*.7)+'h'+(size*10.4)+'" stroke="#bad0ac" stroke-width="1.5"/>';
            result+=label(x+2.5*size,cy,plot.length+' × '+plot.width,size,color);
            result+=label(x+8*size,cy,plot.area,size,color);
        });
        return result;
    }
    function bed(x,y,cols,rows,u,f,path) {
        const w = cols*u, h = rows*u;
        const stroke = Math.max(.9,Math.min(u*.034,3.5));
        const rail = Math.min(u*.14, f*.31);
        const top = -f*.66, side = -f*.67;
        let art = '<g transform="translate('+x+' '+y+')">';
        art += '<rect y="'+rail*.72+'" x="'+(-rail*.82)+'" width="'+(w+rail*1.64)+'" height="'+(h+rail*1.1)+'" rx="'+rail+'" fill="#74702b" opacity=".24"/>';
        art += '<rect width="'+w+'" height="'+h+'" fill="url(#lawn)"/>';
        for (let j=0;j<rows;j++) {
            for (let i=0;i<cols;i++) {
                if ((i+j)%2) art += '<rect x="'+i*u+'" y="'+j*u+'" width="'+u+'" height="'+u+'" fill="#eaf3a7" opacity=".43"/>';
                const color=['#fffdf1','#ff966d','#ffde62','#fffdf1','#ffc75a'][(i+3*j)%5];
                const lean = ((i*7+j*13)%17)-8;
                art+='<use href="#bloom" color="'+color+'" transform="translate('+(i+.5)*u+' '+(j+.5)*u+') rotate('+lean+') scale('+u/100+')"/>';
            }
        }
        if (path) {
            // A continuous strip marks the fifth row reserved for the path.
            const offset = 4*u;
            const extra = Math.min(u*.8,x*.38,(demo.clientWidth-x-w)*.86);
            art += '<rect x="'+(-extra)+'" y="'+offset+'" width="'+(w+2*extra)+'" height="'+u+'" fill="url(#path)" opacity=".85"/>';
            art += '<path d="M'+(-extra)+' '+offset+'h'+(w+2*extra)+'" stroke="#ac783c" stroke-width="'+stroke+'" stroke-dasharray="6 4"/>';
        }
        let grid = '';
        for (let i=1;i<cols;i++) grid+='M'+(i*u)+' 0v'+h;
        for (let i=1;i<rows;i++) grid+='M0 '+(i*u)+'h'+w;
        art += '<path d="'+grid+'" fill="none" stroke="#356a42" stroke-width="'+stroke+'"/>';
        art += '<rect width="'+w+'" height="'+h+'" fill="none" stroke="#854d25" stroke-width="'+(rail*1.35)+'"/>';
        art += '<rect width="'+w+'" height="'+h+'" fill="none" stroke="#d99447" stroke-width="'+rail+'"/>';
        art += '<rect width="'+w+'" height="'+h+'" fill="none" stroke="#ffcf79" stroke-width="'+(rail*.34)+'"/>';
        const post = (i,j) => '<use href="#post" transform="translate('+(i*u)+' '+(j*u)+') scale('+rail+')"/>';
        for (let i=0; i<=cols; i++) art+=post(i,0)+post(i,rows);
        for (let i=1; i<rows; i++) art+=post(0,i)+post(cols,i);
        const r = f*.18;
        art += '<path d="M0 '+top+'h'+w+'M0 '+(top-r)+'v'+2*r+'M'+w+' '+(top-r)+'v'+2*r+
            'M'+side+' 0v'+h+'M'+(side-r)+' 0h'+2*r+'M'+(side-r)+' '+h+'h'+2*r+'" fill="none" stroke="#52785b" stroke-width="'+Math.max(1.4,f*.065)+'"/>';
        art += label(w/2,-f*1.25,metres(cols),f*.94);
        art += label(-f*1.85,h/2,metres(rows),f*.94);
        return art+'</g>';
    }
    function meadow(w,h,f) {
        const d = Math.min(w*.18,h*.26,f*4.4);
        let art = `<defs>
          <radialGradient id="field" cy="39%" r="74%">
            <stop stop-color="#fffcf2"/><stop offset=".74" stop-color="#f4f5da"/><stop offset="1" stop-color="#dce9bc"/>
          </radialGradient>
          <linearGradient id="lawn" x2="0" y2="1">
            <stop stop-color="#b6d983"/><stop offset="1" stop-color="#8fc371"/>
          </linearGradient>
          <pattern id="path" width="30" height="25" patternUnits="userSpaceOnUse">
             <rect width="30" height="25" fill="#fae8bd"/>
             <path d="M0 1h30M0 13h30M10 1v12M24 13v12" fill="none" stroke="#b79762" opacity=".56"/>
          </pattern>
          <g id="post">
             <rect x="-.95" y="-.82" width="1.9" height="2" rx=".36" fill="#704127"/>
             <rect x="-.82" y="-.94" width="1.64" height="1.62" rx=".32" fill="#f4b561" stroke="#995529" stroke-width=".24"/>
             <path d="M-.49 -.62H.43" stroke="#ffe0a1" stroke-width=".26" stroke-linecap="round"/>
             <circle r=".24" fill="#a56033"/>
          </g>
          <g id="bloom">
            <ellipse cy="27" rx="21" ry="6" fill="#316e38" opacity=".14"/>
            <path d="M0 27Q-2 0 -6 -10" fill="none" stroke="#396639" stroke-width="4" stroke-linecap="round"/>
            <path d="M0 25Q-20 30 -29 6Q-8 1 0 25" fill="#408343"/>
            <path d="M0 24Q4 0 30 1Q29 23 0 24" fill="#42813b"/>
            <path d="M0 23Q9 13 22 7M-3 23Q-10 14 -22 10" fill="none" stroke="#9bcf60" stroke-width="2.4" stroke-linecap="round"/>
            <g transform="translate(-4 -12)">
               <circle r="19" cy="3" fill="#805928" opacity=".2"/>
               <g fill="currentColor">${Array.from({length:7},(_,i)=>'<ellipse cy="-12" rx="8.6" ry="10" transform="rotate('+(360*i/7)+')"/>').join('')}</g>
               <circle r="8.7" fill="#c06c24"/><circle r="7.3" cy="-1.2" fill="#ffb32e"/>
               <circle r="2.7" cx="-2" cy="-3" fill="#ffdf75"/>
            </g>
          </g>
          <g id="sprigs">
             <path d="M0 0V-82Q20-44 48-53Q74-43 81-15Q111-20 137 0Z" fill="#b6d594"/>
             <path d="M0 0V-64Q17-35 28-39Q44-47 66-23Q74-8 120 0Z" fill="#9fc985"/>
             <path d="M26-17q-16-7-15-19q12 3 15 19q-3-21 7-31q4 14-7 31q6-12 18-14q-4 11-18 14M89-5q-8-6-7-14q7 4 7 14q4-11 12-10q-2 8-12 10" fill="#78ae68"/>
             <use href="#bloom" color="#fffcec" transform="translate(50 -28) rotate(12) scale(.54)"/>
             <use href="#bloom" color="#ffcd68" transform="translate(69 -14) rotate(-10) scale(.37)"/>
          </g>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#field)"/>
        <use href="#sprigs" transform="translate(0 ${h}) scale(${d/100})" opacity=".78"/>
        <use href="#sprigs" transform="translate(${w} ${h}) scale(${-d/117} ${d/115})" opacity=".78"/>`;
        return art;
    }
};
