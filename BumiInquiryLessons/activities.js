// All coordinates and labels come from this lesson's own data.
window.createActivity = function createActivity(id, page, state, guidedGarden) {
    const demo = document.getElementById('demo');
    const value = document.getElementById('value');
    const controls = document.getElementById('controls');
    let stop = () => {}, detail = '';
    const status = label => {value.textContent = label;};
    const scene = (body, alt, height=330) => {
        detail = alt;
        demo.innerHTML = '<svg role="img" aria-label="'+alt+'" viewBox="0 0 600 '+height+'">'+body+'</svg>';
    };
    function button(text, onClick, group=controls) {
        const b = document.createElement('button');
        b.textContent = text;
        b.onclick = onClick;
        group.append(b);
        return b;
    }
    function slider(low, high, step, label, draw) {
        const l = document.createElement('label');
        l.textContent = label;
        const input = document.createElement('input');
        input.type='range'; input.min=low; input.max=high; input.step=step;
        input.value=state.n;
        input.oninput=()=>{state.n=input.valueAsNumber;draw();};
        l.append(input); controls.append(l);
        if(document.documentElement.classList.contains('festival-guide')){
            const adjust=(delta)=>{
                input.value=String(Math.max(low,Math.min(high,state.n+delta)));
                state.n=input.valueAsNumber;
                draw();
            };
            button('− '+step,()=>adjust(-step));
            button('+ '+step,()=>adjust(step));
        }
    }
    function choices(labels, name, draw) {
        const keys = labels.map((label,i)=>button(label,()=>{
            state[name]=i;
            update();
            draw();
        }));
        function update(){keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(state[name]===i)));}
        update();
    }
    const line=(x,y,u,v,color='#977749',width=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
    const text=(x,y,s)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'">'+s+'</text>';
    demo.replaceChildren();controls.replaceChildren();status('');
    if(id==='garden'){
        const half=page===6?8:10;
        state.n??=[0,2,2,3,2,4,2][page];
        const maxWidth=page===5?4:half/2;
        const measure=(width=state.n)=>({
            width, length:half-width, area:width*(half-width), perimeter:half*2
        });
        if(guidedGarden)return guidedGarden({state,measure,maxWidth});
        function plot(cx,cy,n,u) {
            const m=measure(n).length, x=cx-m*u/2,y=cy-n*u/2;
            let s='<rect x="'+x+'" y="'+y+'" width="'+(m*u)+'" height="'+(n*u)+'" fill="#b7d4a5"/>';
            for(let i=0;i<=m;i++)s+=line(x+i*u,y,x+i*u,y+n*u,'#27705b',i===0||i===m?5:1.6);
            for(let i=0;i<=n;i++)s+=line(x,y+i*u,x+m*u,y+i*u,'#27705b',i===0||i===n?5:1.6);
            return s+text(cx,y-12,m+' 米')+text(x-38,cy+7,n+' 米');
        }
        if(page===2){
            scene(plot(167,158,2,29)+plot(452,158,4,34)+text(167,284,'甲')+text(452,284,'乙'),'甲长8米宽2米，乙长6米宽4米');
            status('每个小方格代表 1 平方米');
        }else{
            function draw(){
                const {width:n,length:m,area,perimeter}=measure();
                scene(plot(313,176,n,Math.min(52,470/m)),m+' 米 × '+n+' 米');
                status('围栏 '+perimeter+' 米'+(state.reveal?'　面积 '+area+' 平方米':'　每格 1 平方米'));
                show.textContent=state.reveal?'隐藏面积':'核对面积';
            }
            slider(1, maxWidth, 1,'调整短边长度（米）',draw);
            const show=button('核对面积',()=>{state.reveal=!state.reveal;draw();});
            draw();
        }
    }
    if(id==='route'){
        const closed=page>=5;
        state.path??=[page===6?[4,3]:[0,0]];
        const path=state.path;
        const cx=x=>96+102*x,cy=y=>277-72*y;
        function draw(msg=''){
            let s='';
            for(let y=0;y<=3;y++)s+=line(cx(0),cy(y),cx(4),cy(y),'#bfae89',13);
            for(let x=0;x<=4;x++)s+=line(cx(x),cy(0),cx(x),cy(3),'#bfae89',13);
            if(closed)s+=line(130,260,164,294,'#b1351f',8)+line(130,294,164,260,'#b1351f',8);
            for(let i=1;i<path.length;i++){
                const [a,b]=path[i-1],[x,y]=path[i];
                s+=line(cx(a),cy(b),cx(x),cy(y),'#046454',9);
            }
            for(let x=0;x<=4;x++)for(let y=0;y<=3;y++)s+='<circle cx="'+cx(x)+'" cy="'+cy(y)+'" r="7" fill="#344e40"/>';
            const [x,y]=path.at(-1);
            s+=text(cx(0),319,'校门')+text(cx(4),37,'礼堂')+text(cx(2),183,'花圃')+text(552,98,'↑ 北');
            s+='<circle cx="'+cx(x)+'" cy="'+cy(y)+'" r="16" fill="#c84220" stroke="white" stroke-width="4"/>';
            scene(s,'校门在西南角，礼堂在东北角，花圃在校门以东2段以北1段。横向4段，纵向3段。'+(closed?'校门往东第一段封闭。':'')+'棋子在校门以东'+x+'段，以北'+y+'段。');
            const end=page===6?x===0&&y===0:x===4&&y===3;
            if(end && page>=3 && page!==4) msg=path.some(([a,b])=>a===2&&b===1)?'经过花圃到达':'到了，经过花圃了吗？';
            status((msg||'每段 50 米')+'　已走 '+(path.length-1)+' 段');
        }
        for(const [name,dx,dy] of [['向北',0,1],['向东',1,0],['向南',0,-1],['向西',-1,0]]){
            button(name,()=>{
                const [a,b]=path.at(-1), x=a+dx,y=b+dy;
                if(x<0||x>4||y<0||y>3)return draw('走到边界了');
                if(closed&&b===0&&y===0&&x+a===1)return draw('这段路封闭了');
                if(path.length>=41)return draw('请撤销或重置本页');
                path.push([x,y]);draw();
            });
        }
        button('撤销',()=>{if(path.length>1)path.pop();draw();});
        draw();
    }
    if(id==='shadow'){
        state.n??=[0,30,30,20,40,25,30][page];
        state.d??=60;
        function draw(){
            const x=50+state.n*7, end=50+state.d*7, h=21*state.d/state.n, size=6*state.d/state.n;
            const rounded=Number(size.toFixed(1));
            const s='<path d="M50 160 L'+end+' '+(160-h)+' v'+2*h+' Z" fill="#f4cd68"/>'+
                line(end,20,end,296,'#857461',5)+line(end,160-h,end,160+h,'#173e38',16)+
                line(50,160,end,160-h)+line(50,160,end,160+h)+
                '<circle cx="50" cy="160" r="13" fill="#b34914"/>'+line(x,139,x,181,'#ab341d',10)+
                text(50,212,'灯')+text(x,125,'纸偶')+text(x,215,'6 cm')+text(end,321,'幕布')+
                line(50,260,x,260,'#a04b22',3)+text((50+x)/2,292,state.n+' cm');
            scene(s,'点光源、纸偶和幕布。灯到幕 '+state.d+' 厘米，灯到纸偶 '+state.n+' 厘米。');
            status('灯到幕 '+state.d+' 厘米'+(state.reveal?'　影高 '+rounded+' 厘米':'　先猜影高'));
            reveal.textContent=state.reveal?'遮住读数':'看影高';
        }
        slider(15,50,5,'移动纸偶，改变它到灯的距离（厘米）',draw);
        const reveal=button('看影高',()=>{state.reveal=!state.reveal;draw();});
        if(page===6)button('移动幕布',()=>{state.d=state.d===60?70:60;draw();});
        draw();
    }
    if(id==='beat'){
        state.notes??=[null,[1,1,1,1],[1,1,1,0],[1,0,1,1],[1,0,1,1],[1,0,0,1],[1,1,0,1,1,0,0,0]][page];
        const notes=state.notes, grid=document.createElement('div');
        grid.className='beats';demo.append(grid);
        let audio, timer, playing=false, generation=0;
        const keys=notes.map((_,i)=>button('',()=>{stop();notes[i]=1-notes[i];draw();},grid));
        function draw(){
            keys.forEach((b,i)=>{
                b.innerHTML='<small>第 '+(1+i%4)+' 拍</small>'+(notes[i]?'拍':'停');
                b.setAttribute('aria-label','第 '+(1+Math.floor(i/4))+' 小节第 '+(1+i%4)+' 拍，'+(notes[i]?'拍手':'休止'));
                b.setAttribute('aria-pressed',String(Boolean(notes[i])));
            });
            detail=notes.map((v,i)=>(i===4?'下一小节，':'')+(v?'拍':'停')).join('，');
            status('每分钟 80 拍，点格子切换拍手和休止');
        }
        const play=button('播放节奏',async()=>{
            if(playing)return stop();
            const request=++generation;
            playing=true;play.textContent='停止';
            try{
                if(!audio)audio=new AudioContext();
                await audio.resume();
            }catch{audio=null;}
            if(!playing||request!==generation)return;
            let i=0;
            const epoch=performance.now();
            function tick(){
                if(i>=notes.length)return stop();
                keys.forEach((b,j)=>b.classList.toggle('active',i===j));
                status((audio?.state==='running'?'':'静音指拍　')+'第 '+(1+Math.floor(i/4))+' 小节　第 '+(1+i%4)+' 拍');
                if(notes[i] && audio?.state==='running'){
                    const t=audio.currentTime, osc=audio.createOscillator(), gain=audio.createGain();
                    osc.frequency.value=i%4?525:735;
                    gain.gain.setValueAtTime(.18,t);
                    gain.gain.exponentialRampToValueAtTime(.001,t+.1);
                    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.11);
                }
                i++;
                timer=setTimeout(tick,Math.max(0,epoch+i*750-performance.now()));
            }
            tick();
        });
        stop=()=>{
            generation++;playing=false;clearTimeout(timer);
            keys.forEach(k=>k.classList.remove('active'));
            play.textContent='播放节奏';
            audio?.close().catch(()=>{});audio=null;
            draw();
        };
        draw();
    }
    if(id==='poster'){
        const paper=['#fff0ae','#15473f'], ink=['#fffdf5','#1c3134'];
        state.bg??=0;state.ink??=page===4?0:1;state.large??=0;
        function draw(){
            demo.replaceChildren();
            const colors=page===2?[0,1]:[state.ink];
            colors.forEach(i=>{
                const poster=document.createElement('div');
                poster.className='poster';
                poster.style.backgroundColor=paper[state.bg];poster.style.color=ink[i];
                poster.innerHTML='<b>影子剧场</b><strong>周五 14:00</strong>学校礼堂';
                if(state.large)poster.querySelector('strong').style.fontSize='1.55em';
                demo.append(poster);
            });
            status(page===2?'同一底色，两种字色':'周五演出海报');
            detail='海报原文为影子剧场，周五 14:00，学校礼堂。'+(state.bg?'深绿':'浅黄')+'底，'+colors.map(i=>i?'深色字':'白字').join('和')+'。时间'+(state.large?'放大':'常规')+'。';
        }
        if(page===3||page===6)choices(['浅黄底','深绿底'],'bg',draw);
        if([3,4,6].includes(page))choices(['白字','深色字'],'ink',draw);
        if(page>=5)choices(['原字号','放大时间'],'large',draw);
        draw();
    }
    return {stop, describe:()=>[detail,value.textContent].filter(Boolean).join(' ')};
};
