// Dedicated student view for AIChat. The regular lesson, overview, printable
// materials and standalone navigation stay independent of this opt-in route.
window.startClassroomProjection = function startClassroomProjection(lesson, main, channel, speakText) {
  'use strict';
  const id = lesson.id;
  const sequence = {
    chinese: [1,2,3,3,4,5,6,7,7,8,9,10,11,11,12,13],
    math: [1,2,2,3,4,4,5,5,6,7,8,9,10,11,12],
    english: [1,2,3,3,4,4,5,6,6,7,7,8,8,9,10,10,11,11,12,12,13]
  }[id];
  if (!sequence || !lesson.pages || sequence.at(-1) !== lesson.pages.length) return;
  const pageText = {
    chinese: [
      ['看一看','能从图上直接读出距离、体积或温度吗？'],
      ['读准词语','摄氏度（℃）','繁殖','水蒸气'],
      ['找一找','哪组关联词把两部分连了起来？'],
      ['第 4 自然段','虽然……但是……','从太阳的特点，转到太阳与我们的关系。'],
      ['哪句更具体？','太阳离我们很远很远。','日地平均距离约为 1.5 亿千米。'],
      ['把地球当作参照','约 130 万个地球','比较的是直径，还是体积？'],
      ['大火球','表面温度','五千多摄氏度'],
      ['待审展签','太阳的直径约是地球的 130 万倍。','找出需要改的两个字。'],
      ['修改后','太阳的体积约是地球的 130 万倍。','数值要和比较的量对应。'],
      ['从阳光到米饭','太阳光　→　水稻生长','结出稻谷　→　米饭'],
      ['从阳光到雨','水受热蒸发　→　水汽遇冷凝结','小水滴聚大　→　雨落下来'],
      ['怎样写得更清楚？','“小布米矮矮的。”','给出读数和单位，再选一个熟悉的参照。'],
      ['示例测量','小布米　94 厘米','课桌　70 厘米'],
      ['介绍自己','我高约 94 厘米，比这张 70 厘米高的课桌高约 24 厘米。'],
      ['任选一个特点','远　·　大　·　热','读出证据，再说它帮你想清了什么。'],
      ['说清楚一件事物','写清数据和单位　·　找参照','请听众复述，检查表达效果。']
    ],
    math: [
      ['只看正面','看到三格，一定只有三块吗？'],
      ['前后排成一列','积木一样大。先想一想，分别能看到几格？'],
      ['前后排成一列','两块从正面看重合了。'],
      ['模型 A','底层摆成 L 形。把第 4 块叠在前排左边那块上。'],
      ['正对模型','从底线往上数。'],
      ['正对着看','左列 2 层，右列 1 层。'],
      ['换个方向','从正上方看，哪些位置被占用了？'],
      ['从上面看','只看位置是否被占，右后格为空。'],
      ['向左边走','站在模型左边，面向模型。前排在左手边，还是右手边？'],
      ['核对模型 A','从左面看，右手边是前排，左手边是后排。'],
      ['模型 B','顶层的一块从前左移到后左，底层三块不动。'],
      ['模型 A 与 B','两件展品从正面看都是左高右低。'],
      ['左面图','从左面看，A 高列在右，B 高列在左。'],
      ['模型 C · 各列层数','后排　1　2　0','前排　1　1　1'],
      ['核对模型 C','选定方向，正对着看，分清占格和列高。']
    ],
    english: [
      ['Look closely','Your friend sighs and looks at Monday on the calendar.'],
      ['One project','Two ideas'],
      ['Who wants to do what?','John and Mike have different plans.'],
      ['Listen for two clues','What are their ideas?','When is it due?'],
      ['One project','Two ideas'],
      ['Due on Monday','Let’s finish one first and do the other together.'],
      ['What’s the matter?','I can’t finish my picture.','Let’s draw it together!'],
      ['I’ve lost my ruler.','What can you do?'],
      ['I’ve lost my ruler.','You can use mine.','Let’s look for it together.'],
      ['My first day here','I feel worried …'],
      ['What’s the matter?','Come and sit with us!'],
      ['These books are heavy!','You can use my pen.','Let’s carry them together!'],
      ['Heavy books','Let’s carry them together!','Offer help that fits the problem.'],
      ['I’m worried about our poster.','Ask before you guess.'],
      ['Listen first','What does your friend need?'],
      ['My green pen is dry.','You can use my green pen.'],
      ['One poster','Two different ideas.'],
      ['Trees or birds?','Let’s draw birds in the trees!'],
      ['Your turn','I can’t spell this long word.'],
      ['Your turn','I can’t spell this long word.','Let’s check the word together.'],
      ['Show you care','Ask kindly. Listen first.','Offer help that fits.']
    ]
  }[id];
  const node = (tag, name, text) => {
    const n=document.createElement(tag);
    if (name) n.className=name;
    if (text) n.textContent=text;
    return n;
  };
  function diagram(views){
    const wrap=node('div','deck-views');
    for (const [label,...rows] of views) {
      const figure=node('figure');
      const grid=node('div','deck-grid');
      grid.style.gridTemplateColumns='repeat('+rows[0].length+',1fr)';
      grid.style.setProperty('--shape',rows[0].length/rows.length);
      for (const c of rows.join(''))grid.append(node('i',c==='1'?'ink':''));
      figure.append(grid,node('figcaption','',label));
      wrap.append(figure);
    }
    return wrap;
  }
  function visual(p,page,step){
    if (id==='math') {
      const predict=sequence[step+1]===page;
      if(page===2 && predict)return diagram([['侧面','11']]);
      if(p.visuals?.length && !predict) return diagram(p.visuals);
      if (page===1||page===9) return diagram([['前面','10','11']]);
      const picture=node('img','deck-model');
      const b=page===8;
      picture.src=b?'model-b.png':'model-a.png';
      picture.alt=b?'模型 B':'模型 A';
      return picture;
    }
    if (id==='chinese') {
      if (page===11) {
        const bars=node('div','deck-measure');
        for (const [label,h] of [['小布米',94],['课桌',70]]){
          const bar=node('div','',label);
          bar.style.height=h+'%';
          bars.append(bar);
        }
        return bars;
      }
      if (page===1||[4,5,6].includes(page)){
        const figure=node('figure','deck-sun');
        const photo=node('img');
        photo.src=lesson.pages[0].image;
        photo.alt=lesson.pages[0].alt;
        figure.append(photo,node('figcaption','','NASA / SDO / AIA · 极紫外着色图像'));
        return figure;
      }
      const marks=['','℃','？','虽然\n但是','','','','展签','体积','稻谷','云雨','多高？','','','证据','复述'];
      return node('strong','deck-word',marks[step]);
    }
    const cards=node('div','deck-clues');
    const predict=sequence[step+1]===page;
    if (page===3 && predict){
      cards.append(node('span','','John or Mike?'),node('span','','Clean up the park'));
    }else if (page<=3){
      for(const item of p.cards)cards.append(node('span','',item));
    }else if(page===4 && predict){
      cards.append(node('span','','Two friends. One project.'));
    }else if(p.secret && (page!==7 || !predict)){
      cards.append(node('span','',p.secret));
    }else {
      const phrases=['','','','Monday','Ask','Ruler','Welcome','Help?','Poster','Pen','Trees','Spell','Listen'];
      cards.append(node('strong','deck-word',phrases[page-1]));
    }
    return cards;
  }
  let origin, sessionId, blocked=true, current=-1, explore=false;
  const seen=new Map();
  const valid=value=>typeof value==='string' && value.length>0 && value.length<=256;
  const trusted=source=>{
    if (['https://keepwork.com','https://cdn.keepwork.com'].includes(source))return true;
    return ['127.0.0.1','localhost','[::1]'].includes(location.hostname) && source===location.origin && source!=='null';
  };
  const post=(type,data)=>parent.postMessage({channel,type,sessionId,lessonId:id,...data},origin);
  function stop(){
    window.mountLessonInteractive?.(null,null,{},lesson,speakText);
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  function render(step,free){
    stop();
    current=step;
    explore=free;
    const page=sequence[current], p=lesson.pages[page-1];
    main.dataset.page=String(page);
    main.dataset.step=String(step);
    main.dataset.demo=p.demo||'';
    document.title=lesson.title+' · P'+page;
    if(location.hash!=='#p'+page) location.replace('#p'+page);
    main.replaceChildren();
    main.classList.toggle('free',free);
    if(p.demo){
      const demo=node('div','deck-demo');
      demo.id='interactive-demo-mount';
      main.append(demo);
      const [head,...lines] = pageText[step];
      if (!free) demo.append(node('div','deck-focus',head+'　'+lines.join('　')));
      const host = node('div','deck-interaction');
      demo.append(host);
      window.mountLessonInteractive(host,null,p,lesson,speakText);
      if(!free && id==='math'){
        const view={0:'front',2:'front',5:'front',7:'top',9:'left'}[step];
        if(view) host.querySelector('[data-cam="'+view+'"]')?.click();
      }
    }else{
      const board=node('article','deck-page');
      const display=node('div','deck-display');
      display.append(visual(p,page,step));
      const [head,...body]=pageText[step];
      const cues=node('div','deck-cues');
      cues.append(node('h2','',head));
      for (const line of body)cues.append(node('p','',line));
      if(free && !p.demo) cues.append(node('p','',p.cards?.at(-1)||'请同桌各举一个例子。'));
      board.append(display,cues);
      main.append(board);
    }
    window.scrollTo(0,0);
  }
  document.body.classList.add('projected');
  document.querySelector('.topbar')?.remove();
  main.replaceChildren();
  window.addEventListener('message',event=>{
    const msg=event.data;
    if(event.source!==parent || msg?.channel!==channel || msg.lessonId!==id || !valid(msg.sessionId))return;
    if(msg.type==='host:init' && msg.guidedVersion===1 && trusted(event.origin)) {
      if(origin && (origin!==event.origin || sessionId!==msg.sessionId))return;
      origin=event.origin;
      sessionId=msg.sessionId;
      post('tool:ready',{capabilities:['lesson-stage-v1']});
      return;
    }
    if(!origin || event.origin!==origin || sessionId!==msg.sessionId ||
        msg.type!=='host:tool-command' || !valid(msg.requestId))return;
    const {requestId,step,page}=msg;
    if(seen.has(requestId)){post('tool:command-result',seen.get(requestId));return;}
    if(msg.command!=='lesson.show' || !Number.isInteger(step) || !sequence[step] || page!==sequence[step] ||
        typeof msg.explore!=='boolean' || typeof msg.blocked!=='boolean'){
      post('tool:command-result',{requestId,ok:false});return;
    }
    blocked=msg.blocked;
    if(current!==step || explore!==msg.explore || ['replay','restart'].includes(msg.intent))render(step,msg.explore);
    const reply={requestId,ok:true,step:current,page:sequence[current],explore};
    seen.set(requestId,reply);
    if(seen.size>128)seen.delete(seen.keys().next().value);
    post('tool:command-result',reply);
  });
  const pressed = new Set();
    window.addEventListener('pointerdown', e=>pressed.add(e.pointerId),true);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
        window.addEventListener(type,e=>pressed.delete(e.pointerId),true);
    window.addEventListener('blur',()=>pressed.clear());
    window.addEventListener('keydown',event=>{
    if(!origin || current<0 || event.defaultPrevented || event.isComposing || document.hidden ||
        event.shiftKey || event.altKey || event.ctrlKey || event.metaKey)return;
    if(event.target.closest('textarea,input:not([type=range]),select,[contenteditable]'))return;
    if((event.repeat||blocked) && event.target.closest('button') && ['Enter',' '].includes(event.key))event.preventDefault();
    if(blocked || explore && event.key!=='Escape')return;
    if (['Enter',' '].includes(event.key) && event.target.closest('button:focus-visible')) return;
    if(![' ','ArrowLeft','ArrowRight','PageUp','PageDown','ArrowUp','ArrowDown','Enter','Escape'].includes(event.key))return;
    event.preventDefault();
    if(!pressed.size && !event.repeat)post('tool:guide-key',{key:event.key});
  });
  window.addEventListener('pagehide',stop);
};
