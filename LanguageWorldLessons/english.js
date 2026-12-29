import {facilities,hintForChoice} from './lessons.js';

// These prompts are local rehearsal cards, never model replies or tutor evidence.
// Keep the two different page 10 encounters separate by indexing activities.
export const stops = ['Office','Amenities','Café','Leasing office'];
export const roles = {teacher:'English coach',Jenna:'Your colleague',Jessica:'Property manager'};
export const places = {
    desk:'Desk', meeting:'Meeting room', lounge:'Lounge', games:'Game room',
    cafeteria:'Cafeteria', coffeeArea:'Coffee bar', nursing:'Nursing room', coffee:'Coffee machine',
    A:'A · Downtown', B:'B · Tech Park',
};
const cards = [
    ['Welcome! Where do you usually work, and what’s it like there?',
        '先说地点，再补一个你在那儿工作的细节。','from home · in an office · a hybrid schedule',
        'A new colleague is visiting tomorrow. Where should you meet, and why?'],
    ['Look at these desks. How would you describe the space between them?',
        '先选一个描述空间的词，再调整语气的强弱。','fairly · quite · extremely   /   cramped · spacious',
        'Now picture a packed elevator. Describe it without using the same adjective.'],
    ['What would you change about this office to make it work for you?',
        '对照眼前和理想中的办公室，说一个你想改变的地方。','at the moment · ideally · I’d prefer',
        'You share a desk with someone who makes calls all day. Suggest a change.'],
    ['We can only afford three facilities. What comes first on your list, and why?',
        '按优先级选三项设施。解释第一项能帮到谁。','my top priority · helpful for · more useful than',
        'The budget just got cut. Which facility would you give up first?'],
    ['Hi Mark! We’ve just moved in. What’s the first thing you noticed?',
        '你是 Mark。先聊一个细节，再问 Jenna 的感受。','I noticed · the new layout · how about you',
        'It’s much brighter here, but I miss the old team space. What would you do with this corner?'],
    ['Hey Mark, I’m grabbing a coffee. What would you like to know about our new office?',
        '你是 Mark。问 Jenna 搬家后有什么变化，听完再追问。','how do you feel about · do you miss · what’s changed',
        'The new place is quiet, but now I hardly see my teammates. What could bring us together?'],
    ['Think of a time your surroundings affected your work. What happened?',
        '举一次具体经历，说清工作环境带来的影响。','when · helped me focus · made it harder to',
        'Your manager wants everyone back in the office. How would you respond?'],
    ['You’re Lee. You’ll be in LA for two months. What does your team need from a short-term office?',
        '说明需要多久、供几人用，再提一个硬性条件。','a two-month lease · room for · within walking distance',
        'Two more people are joining the trip. What would you ask the agent now?'],
    ['I have two places to show you, Lee. Shall we look downtown or at Tech Park first?',
        '看看两处办公室，选一处，再说出愿意接受的代价。','better located · more spacious · even though',
        'Your team needs a visitor area. Does that change your decision?'],
    ['Hi Lee, it’s Jessica. Which place would you like to rent, and what’s your biggest concern?',
        '用两个形容词和一个程度副词说出取舍，再提出一个要求。','fairly well located · quite cramped · could you',
        'The owner won’t lower the rent. What else could you ask for?'],
    ['A new team is moving to your city. Describe the office you’d find for them and defend your top priority.',
        '换个团队，独立描述理想办公室并解释最重要的设施。','地点 → 空间特点 → 最重要的设施 → 理由',
        'The team now works night shifts. Pitch a different space and explain the trade-off.'],
];
const names = keys=>keys.map(k=>places[k].toLowerCase());
export function rehearsalQuestion(stage,selected,key) {
    const ranked=names(selected.filter(k=>facilities.includes(k)));
    if (key==='teacher' && stage===0) return 'I’m Alex. Do you work from home, in an office, or a bit of both?';
    if (key==='desk') return stage===0 ? 'Is your desk at home or in an office? What’s on it?' : cards[1][0];
    if (key==='coffee') return 'Mark, the coffee machine is finally working! How do you like our new break area?';
    if (key==='Jenna' && ![4,5].includes(stage)) return 'Hi Mark! What do you miss about our old office?';
    if (stage===3 && ranked.length) {
        return ranked.length<3 ? 'Your first choice is the '+ranked[0]+'. What else would make your workday easier?'
            : 'Why put the '+ranked[0]+' ahead of the '+ranked[1]+' and the '+ranked[2]+'?';
    }
    const choice=selected.findLast(k=>k==='A'||k==='B');
    if (choice && (stage===8 || key==='A' || key==='B' || key==='Jessica')) {
        return hintForChoice(selected);
    }
    if (stage===9 && choice) return choice==='A' ? 'Lee, you liked the downtown office. What would you ask the owner to change before signing?'
        : 'Lee, you picked Tech Park. What would make that commute work for your team?';
    return cards[stage][0];
}

export function clue(stage,level) {
    return cards[stage][level===1?1:2];
}

// Return a question or a narrow editing cue. The self-practice UI explicitly
// labels these as exercises. A text match is not a proficiency or speech score.
export function practiceTurn(stage,text,selected,previous='') {
    const tokens=s=>s.toLowerCase().replace(/[’]/g,"'").match(/[a-z]+(?:'[a-z]+)?/g) || [];
    const words=tokens(text);
    const transfer=Boolean(previous);
    if (transfer && tokens(previous).join(' ')===words.join(' ')) {
        return {tip:'换了场景，试着改一个细节，用你自己的话再说一遍。'};
    }
    const has=pattern=>pattern.test(words.join(' '));
    if (words.length<3 || has(/^(?:ok|okay|yes|no|i see|i don't know|i am not sure|i have no idea)$/)) {
        return {tip:'试着用一句完整的英语，加上你自己的细节。'};
    }
    if (has(/\bvery very\b/)) return {tip:'连用两次 very 了。换一个程度副词再试一次。'};
    if (has(/\b(?:more better|more quieter|more bigger)\b/)) return {tip:'比较级前多了一个 more。去掉它，再完整说一遍。'};
    if (has(/\bequipments\b/)) return {tip:'equipment 是不可数名词。想想怎么表达多件设备，再试一次。'};
    if (has(/\b(?:is|feels|was|gets) (?:very |so |quite )?crowd\b/)) return {tip:'crowd 是名词。换成形容词再描述这里。'};
    if (!transfer && stage===0 && has(/\b(?:home|remote|remotely|hybrid)\b/)) {
        return {next:'You’re on a video call from home. How would you describe the space behind you?'};
    }
    if (stage===1 && !has(/\b(?:pretty|quite|fairly|extremely|really|very|rather|so|too|slightly|incredibly|a (?:bit|little)|not (?:very|exactly))\b/)) {
        return {tip:'给形容词加一个表示程度的词，让对方知道有多挤或多宽敞。'};
    }
    if ([3,8,9,10].includes(stage) && !has(/\b(?:because|but|since|so|while|although|though|for|helps?|means?|lets?|makes?|allows?|worth|despite|as|however|which|to)\b/)) {
        return {tip:'再加一个理由或代价，让听的人理解你的选择。'};
    }
    if (stage===5 && !transfer && !text.includes('?') && !has(/\b(?:how|why|do you|did you|what|would you|are you)\b/)) {
        return {tip:'把话题交给 Jenna。追问一句她对新办公室的感受。'};
    }
    if (transfer) return {next:'Compare your two answers. What did you say differently this time?',review:true};
    if (stage===3 && selected.some(k=>facilities.includes(k))) {
        const top=places[selected.find(k=>facilities.includes(k))].toLowerCase();
        return {next:'The '+top+' has to close for a month. What alternative would you suggest?'};
    }
    if (stage===8 && selected.includes('B')) return {next:'A teammate needs to pick up her kids by five. How could you make Tech Park work for her?'};
    if (stage===8 && selected.includes('A')) return {next:'A client wants to bring six people to the downtown office. What would you arrange?'};
    return {next:cards[stage][3]};
}

// Short, topic-specific phrase senses. Unrecognised words stay plain text.
export const expressions={
    'usually':'通常 · how often something happens',
    'hybrid':'混合办公的 · a hybrid schedule',
    'from home':'居家办公 · work from home',
    'colleague':'同事 · a person you work with',
    'desks':'办公桌 · a row of desks',
    'space':'空间 · enough space for two',
    'spacious':'宽敞的 · a spacious lobby',
    'cramped':'狭小拥挤的 · feel cramped',
    'fairly':'相当、还算 · fairly quiet',
    'well-equipped':'设备齐全的 · a well-equipped kitchen',
    'afford':'负担得起 · can afford to rent',
    'facilities':'设施 · shared facilities',
    'ahead of':'排在……之前 · put A ahead of B',
    'moved in':'搬进来了 · move in',
    'noticed':'注意到 · notice a change',
    'grabbing a coffee':'顺便去喝杯咖啡 · grab a coffee',
    'surroundings':'周围环境 · your surroundings',
    'short-term':'短期的 · a short-term lease',
    'downtown':'市中心 · work downtown',
    'commute':'通勤路程 · a long commute',
    'worth it':'值得 · Is it worth it?',
    'concern':'顾虑 · my main concern',
    'trade-off':'取舍 · a trade-off between cost and space',
    'rent':'租用 或 租金 · rent an office',
};
export const phrasePattern=new RegExp('\\b('+Object.keys(expressions).join('|')+')\\b','gi');

// Dictation only writes an editable draft. Never opens the live call or sends
// automatically. The host owns the microphone throughout a real lesson.
export function dictation(onText,onState,onError) {
    const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition;
    let current;
    function stop() {
        const previous=current;
        current=null;
        previous?.abort();
        onState(false);
    }
    function toggle() {
        if (current) return stop();
        if (!Recognition) return onError('当前浏览器不支持语音输入，可打字练习。');
        try {
            const mic=current=new Recognition();
            mic.lang='en-US';
            mic.interimResults=false;
            mic.onresult=e=>{
                if (current!==mic) return;
                const draft=e.results[e.resultIndex]?.[0]?.transcript;
                if (draft) onText(draft);
                stop();
            };
            mic.onend=()=>{if (current===mic) { current=null;onState(false); }};
            mic.onerror=e=>{
                if (current!==mic) return;
                stop();
                onError(e.error==='not-allowed'?'没有麦克风权限，可直接打字练习。':'没有听清，请重试或打字。');
            };
            mic.start();
            onState(true);
        } catch {stop();onError('无法启动语音输入，可直接打字练习。');}
    }
    return {toggle,stop,supported:Boolean(Recognition)};
}
