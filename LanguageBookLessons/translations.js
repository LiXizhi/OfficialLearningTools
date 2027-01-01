import { course, english } from './course.js';
const [office, move, lunch] = english.pages.slice(3, 6);
const phrases = new Map();
const key = (t) => t.trim().replace(/[’]/g, "'").replace(/\s+/g, ' ').toLowerCase();
const add = (en, zh) => phrases.set(key(en), zh);
const group = (en, zh) => en.forEach((x, i) => add(x, zh[i]));
group(
  [
    'Office Stories',
    'Office facilities',
    'A new office',
    'Lunch break',
    'Listen & repeat',
    'Alex',
    'Jenna',
    'Mark',
  ],
  ['办公室故事', '办公设施', '新办公室', '午休', '听示范并跟读', '亚历克斯（老师）', '珍娜', '马克'],
);
add('I can concentrate when …', '当……时我能集中注意力。');
add('My favorite workspace was …', '我最喜欢的工作空间是……');
add('Jessica', '杰西卡（物业经理）');
add('Lee', '李先生');
add('I have two locations available.', '我有两处可租的房源。');
add('Which one works better for you?', '哪处更适合你？');
for (const p of course.pages.filter((p) => p.glossary)) {
  add(p.title, p.zh);
  for (const [en, zh] of p.glossary) add(en, zh);
  for (const q of p.quiz || []) add(q[0].replace('（　）', q[2 + q[4]]), q[1]);
}
for (const p of course.pages)
  for (const o of p.objects) {
    add(o.label, o.zh);
    add('What do people use the ' + o.label + ' for?', '大家会在' + o.zh + '做什么？');
    add('Why did you put the ' + o.label + ' first?', '你为什么把' + o.zh + '排在第一位？');
    add('The ' + o.label + '? Why is it important to you?', o.zh + '？它为什么对你重要？');
  }
group(
  office.objects.map((o) => o.line),
  [
    '我们可以在这儿边喝咖啡边聊天。',
    '游戏区能让我们放松。',
    '我们在员工食堂吃午饭。',
    '哺乳室给哺乳期的妈妈提供私密空间。',
    '我们在会议室讨论项目。',
    '我们可以在休息室歇一会儿。',
  ],
);
add(
  'Nice work! Now let’s meet Jenna at lunch. You’ll be Mark.',
  '读得很好！现在我们去和珍娜一起吃午饭。你来扮演马克。',
);
add('Which facility matters most to you, and what do you use it for?', '你最看重哪项设施？你用它做什么？');
add(office.prompt, '公司里哪些设施对你最重要？');
add(office.question, '公司里哪些设施对你最重要？为什么？它们有什么用途？');
add(
  office.intro.example + ' ' + office.prompt,
  '你好，我是亚历克斯。看看咖啡区。我喜欢这里，因为能和同事聊天。公司里哪些设施对你最重要？',
);
group(office.lines, ['对我来说，最重要的设施是咖啡区。', '它很适合非正式会议。']);
group(office.frameList, ['对我来说，最重要的设施是……，因为……', '有……很重要。', '它对……很有帮助。']);
group(move.lines, ['珍娜和马克在同一家公司工作。', '他们这周刚搬进新办公室。']);
add(move.question, '珍娜和马克在同一家公司工作。他们这周刚搬进新办公室。');
add(move.prompt, '来认识一下珍娜和马克。听示范，跟读这两句话。');
add(move.opener, '嗨，马克！你还记得我们什么时候搬进这间办公室的吗？');
add(lunch.question, '午休时他们碰面喝咖啡。请分角色对话，聊聊他们的新办公环境。');
add(lunch.prompt, '你扮演马克。跟珍娜打招呼，聊聊新办公室。');
add(lunch.opener, '午休了。你演马克，我演珍娜。你先开口！');
group(lunch.lines, [
  '嗨，珍娜！最近怎么样？',
  '这里离我家有点远。上班路上要花很长时间。',
  '我喜欢新的咖啡区。你呢？',
]);
group(lunch.cues.slice(1), ['挺好的，谢谢！你觉得新办公室怎么样？', '设施怎么样？']);
group(
  lunch.objects.map((o) => o.line),
  ['要来杯咖啡吗？', '你觉得我们的新办公室怎么样？'],
);
group(
  [...office.follow, ...move.follow, ...lunch.follow],
  [
    '你用它做什么？',
    '这为什么对你重要？',
    '你还希望有什么设施？',
    '我们什么时候搬进这间办公室的？',
    '马克和我在同一家公司工作吗？',
    '你觉得我们的新办公室怎么样？',
    '你觉得我们的新办公室怎么样？',
    '你怀念旧办公室的什么？',
    '有什么可以改进的？',
  ],
);
group(
  [
    'It matters to me because …',
    'I use it to …',
    'To me, the most important facility is …',
    'I think our new office is …',
    'They moved …',
    'They work for …',
    'What do you usually do there?',
    'Let’s try that in English. Can you say a little more?',
    'Thanks for sharing, Mark. Let’s get back to work!',
    'Let’s meet two colleagues in their new office.',
    'Oh, that sounds tough. How long is your commute?',
    'Pretty good, thanks! How do you like our new office?',
  ],
  [
    '这对我重要，因为……',
    '我用它来……',
    '对我来说，最重要的设施是……',
    '我觉得我们的新办公室……',
    '他们搬到了……',
    '他们在……工作。',
    '你平时在那里做什么？',
    '试着用英语说。能再多说一点吗？',
    '谢谢分享，马克。我们回去工作吧！',
    '来认识一下新办公室的两位同事。',
    '听起来挺辛苦。你通勤要多久？',
    '挺好的，谢谢！你觉得新办公室怎么样？',
  ],
);
for (const [ja, zh] of [
  ['文法の教室', '语法课堂'],
  ['先生', '老师'],
  ['佐藤', '佐藤'],
  ['田中', '田中'],
  ['聞いて復唱', '听示范并跟读'],
])
  add(ja, zh);
export function translations(history) {
  const tip = document.createElement('div');
  tip.id = 'translation';
  tip.hidden = true;
  tip.setAttribute('role', 'tooltip');
  const selector =
    '.brand strong,h1,.room,#line,#question,#tip,#who,.assist,#content p,#source,#content img';
  let current, timer, original;
  function lookup(text) {
    const direct = phrases.get(key(text)) || history().findLast((t) => t.reply === text && t.zh)?.zh;
    if (direct) return direct;
    return text
      .split(/\n|\s+\/\s+/)
      .map((t) => phrases.get(key(t.replace(/^(?:Jenna|Jessica|佐藤|田中) · |^跟读 ✓ /, ''))))
      .filter(Boolean)
      .join('\n');
  }
  function value(el) {
    if (el.matches('img,#source'))
      return document.querySelector('#slide').alt.split(' · ').slice(1).join(' · ');
    return (el.querySelector('.label') || el).textContent.trim();
  }
  function hide() {
    clearTimeout(timer);
    current?.removeAttribute('aria-describedby');
    tip.hidden = true;
    current = null;
  }
  function show(el, touch) {
    hide();
    if (!el) return;
    const text = value(el),
      zh = lookup(text);
    if (!zh) return;
    current = el;
    original = text;
    (el.closest('dialog') || document.body).append(tip);
    el.setAttribute('aria-describedby', tip.id);
    tip.textContent = zh;
    tip.hidden = false;
    const r = el.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2)) + 'px';
    tip.style.top =
      Math.max(8, Math.min(innerHeight - h - 8, r.top > h + 16 ? r.top - h - 9 : r.bottom + 9)) + 'px';
    if (touch) timer = setTimeout(hide, 4500);
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') show(e.target.closest(selector), false);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'mouse' && current && !current.contains(e.relatedTarget)) hide();
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest(selector);
    show(el?.id === 'source' ? document.querySelector('#content img') : el, true);
  });
  document.addEventListener('focusin', (e) => {
    if (e.target.matches(':focus-visible')) show(e.target.closest(selector), false);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
  window.addEventListener('resize', hide);
  document.addEventListener('scroll', hide, true);
  new MutationObserver(() => {
    if (
      current &&
      (!current.isConnected || value(current) !== original || current.closest('dialog:not([open])'))
    )
      hide();
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });
}
