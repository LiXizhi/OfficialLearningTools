import { targets, credit, reconcile, removeTeacherAddress } from './dialogue.js';
import { roleHints } from './hints.js';
import { activity, labels, planTurn, remember, coach, mayExtend } from './coaching.js';
import { freeShare, teacherProfile, teacherPrompt, prefers } from './teacher.js';
import { translations } from './translations.js';
import { prepareTeacher, speakTeacher, stopTeacher, teacherBusy } from './speech.js';
import { japaneseText } from './japanese.js';
import { course, isJa } from './course.js';
import { reader, $ } from './reader.js';
import { attach } from './tutor.js';
const pages = course.pages,
  panel = $('#panel'),
  host = $('#host'),
  input = $('form input');
const lang = course.lang || 'en-US';
const switcher = document.createElement('a');
switcher.href = isJa ? '?lesson=en' : '?lesson=ja';
switcher.textContent = isJa ? '商务英语 L8' : '日语 N2';
if (isJa) {
  document.title = 'N2 文法 · 沪江 1v1 立体课堂';
  $('.brand strong').textContent = '文法の教室';
  $('.brand small').textContent = '日语 N2　/　第一回';
  $('#line').lang = 'ja';
}
if (course.draft) {
  document.title = course.title + ' · 立体课堂';
  $('.brand strong').textContent = course.title;
  $('.brand small').textContent = isJa ? '日语' : '英语';
  switcher.href = 'studio.html';
  switcher.textContent = '制课 Skill';
}
$('.brand small').append('　·　', switcher);
const view = reader({ turn, move, explore, task });
const key = () =>
  (new URLSearchParams(location.search).has('practice') ? 'rehearsal:' : '') +
  'paper:' +
  course.id +
  ':v' +
  course.version +
  ':' +
  (user || 'guest');
let loginPending = false,
  teaching = false;
let data,
  page,
  s,
  user = '',
  connected = false,
  bridge,
  voice,
  enabled = false,
  busy = false,
  epoch = 0,
  revision = 0,
  timer,
  speech,
  flipping = false;
const blank = () => ({
  seen: [],
  done: [],
  side: [],
  scroll: 0,
  focus: '',
  task: '',
  round: 0,
  history: [],
  rank: [],
  read: 0,
});
function save() {
  try {
    localStorage.setItem(key(), JSON.stringify(data));
  } catch {
    $('#status').textContent = '存储不可用，刷新后进度会丢失';
  }
}
function restore(id = '') {
  stop();
  enabled = false;
  teaching = false;
  user = id;
  teacherProfile(key() + ':teacher');
  data = null;
  try {
    data = JSON.parse(localStorage.getItem(key()));
  } catch {}
  if (!data?.pages || typeof data.pages !== 'object')
    data = { current: pages[0].no, pages: Object.fromEntries(pages.map((p) => [p.no, blank()])) };
  for (const p of pages) data.pages[p.no] ??= blank();
  panel.close();
  show(pages.find((p) => p.no === data.current) || pages[0]);
}
function status(text) {
  $('#status').textContent = text;
}
// Scheduled guidance belongs to one uninterrupted teacher turn.
let cue = 0;
function interrupt() {
  cue++;
  clearTimeout(timer);
  document.querySelector('.spotlight')?.classList.remove('spotlight');
}
function later(ms, fn) {
  const current = cue;
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (current === cue && !document.hidden && !panel.open && !host.open && !input.value && !flipping) fn();
  }, ms);
}
function promptLearner() {
  if (!teaching || s.sorting || practiced() || s.done.length === page.goals.length) return;
  if (page.cues || page.quiz || s.extending) return;
  const current = cue;
  const hint = page.ranking
    ? s.history.length
      ? /why/i.test(s.line)
        ? 'It matters to me because …'
        : 'I use it to …'
      : 'To me, the most important facility is …'
    : currentStem();
  const showHint = () => {
    if (current !== cue) return;
    if (teacherBusy() || speechSynthesisSafe()?.speaking) {
      later(4500, showHint);
      return;
    }
    document.querySelector('.spotlight')?.classList.remove('spotlight');
    $('#tip').textContent = hint;
    $('#tip').hidden = false;
    status('可以这样开头 · ' + hint);
    if (!voice) speak(isJa ? hint : 'You can start with: ' + hint);
  };
  later(Math.max(12000, s.line.length * 85 + 6500), showHint);
}
function finishStep(line) {
  interrupt();
  voice?.close();
  voice = null;
  $('#mic').classList.remove('on');
  const last = page === pages.at(-1);
  status(last ? '本页已完成 · 可查看回顾，也可以留在这里' : '本页已完成 · 准备好后请自己翻页');
  guide();
  speak(line);
}
$('#skip').onclick = () => (page === pages.at(-1) ? $('#review').click() : turn(1));
function cancel() {
  revision++;
  interrupt();
  stopTeacher();
  voice?.cancel();
  speechSynthesisSafe()?.cancel();
}
function stop() {
  cancel();
  epoch++;
  busy = false;
  input.value = '';
  input.disabled = false;
  voice?.close();
  voice = null;
  $('#mic').classList.remove('on');
  status('');
}
let saveTimer;
function move(y) {
  interrupt();
  s.scroll = y;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 150);
}
function show(p) {
  page = p;
  s = data.pages[p.no];
  if (!s.line && s.done.length === p.goals.length && p.main === 'talk' && !p.quiz) {
    s.task = 'talk';
    s.line = s.lastQuestion = p.closing.en;
  }
  data.current = p.no;
  view.show(page, s);
  $('#ideasPanel').hidePopover();
  $('#tip').hidden = true;
  if (s.sorting) status('按喜好顺序点三个不同的房间');
  else if (s.task === 'read') status('先听示范，再点击底部麦克风跟读');
  $('#prev').disabled = p === pages[0];
  $('#next').disabled = p === pages.at(-1);
  render();
}
function progress() {
  const total = pages.reduce((n, p) => n + p.goals.length, 0);
  const count = pages.reduce((n, p) => n + data.pages[p.no].done.length, 0);
  $('#score').textContent = Math.round((count / total) * 100) + '%';
  view.update(s);
}
function practiceLine() {
  if (page.ranking && s.read === 1 && s.focus)
    return page.objects.find((o) => o.id === s.focus)?.line || page.lines[1];
  return page.lines[s.read];
}

function turns() {
  return Math.min(page.turns || 3, prefers('fast') ? 2 : 3);
}
function currentStem() {
  const stems = page.frameList || ['They work for …', 'They moved …'];
  if (!course.draft && !isJa && page.no === 10)
    return (
      {
        focus: 'I can concentrate when …',
        favorite: 'My favorite workspace was …',
        improve: 'I changed … so that …',
      }[s.focus] || stems[0]
    );
  return stems[Math.min(enabled ? s.history.length : s.round, stems.length - 1)];
}
function localFollow(text) {
  if (isJa)
    return !words(text).length
      ? page.prompt
      : s.round >= turns() - 1 && page.main === 'talk'
        ? page.closing.en
        : page.follow[0];
  if (!/[a-z]/i.test(text)) return 'Let’s try that in English. Can you say a little more?';
  if (s.round >= turns() - 1 && page.main === 'talk') return page.closing.en;
  if (!course.draft && page.no === 7 && /two|2/i.test(text)) return page.follow[0];
  if (!course.draft && page.no === 7 && /office|rent/i.test(text)) return page.follow[1];
  if (page.ranking) {
    const facility = page.objects.find((o) => text.toLowerCase().includes(o.label.toLowerCase()));
    if (facility && !/because|helps?|can |for /i.test(text))
      return 'The ' + facility.label.toLowerCase() + '? Why is it important to you?';
    if (/because/i.test(text) && s.round === 0) return 'What do you usually do there?';
  }
  if (!course.draft && page.no === 6 && /commute|far away/i.test(text))
    return 'Oh, that sounds tough. How long is your commute?';
  if (!course.draft && page.no === 6 && /how.s it going|hi jenna|hello jenna/i.test(text))
    return 'Pretty good, thanks! How do you like our new office?';
  return page.follow[s.round % page.follow.length];
}
function practiced() {
  return !enabled && s.task === 'talk' && s.round >= turns() && page.main === 'talk';
}
function guide() {
  const read = s.task === 'read',
    talk = s.task === 'talk',
    finished = s.done.length === page.goals.length;
  const started = read || talk || s.focus || s.history.length;
  const name = page.person;
  const obj = page.objects.find((o) => o.id === s.focus);
  let label = page.guide,
    action =
      page.main === 'read'
        ? '听示范，开始跟读'
        : page.roleTip
          ? '和 ' + page.person + ' 对话'
          : page.no === 1
            ? '开始上课'
            : '开始练习';
  if (finished) {
    label =
      page === pages.at(-1)
        ? '本页完成。查看学习回顾，或留下来再练一次。'
        : '本页完成。准备好后，点「下一页」继续。';
    action = page === pages.at(-1) ? '查看回顾' : '下一页';
  }
  if (s.sorting) {
    label = '按重要程度点三处设施。已选 ' + s.rank.length + ' / ' + page.ranking;
    action = '退出排序';
  } else if (read) {
    label =
      teaching && s.read < page.lines.length - 1
        ? '点「我来读」跟读。下一句示范后自动收音。'
        : '听示范，点「我来读」跟读下方英文。';
    action = '我来读';
  } else if (!finished && started) {
    if (obj && page.ranking && !s.history.length)
      label = '你看了' + obj.zh + '。哪项设施对你最重要？用英语说说理由。';
    else if (talk && page.ranking)
      label = s.history.length
        ? '听老师的追问，用自己的话回答。'
        : '听 Alex 示范，再说你最看重哪项设施。也可以点书里的设施听例句。';
    else if (talk && page.roleTip)
      label = s.history.length ? '接着 ' + page.person + ' 的话说。没想法时，点「提示」。' : page.guide;
    else if (talk)
      label =
        !course.draft && !isJa && page.no === 5
          ? '说说谁在什么时候搬了家。'
          : s.history.length
            ? '听老师的追问，用自己的话回答。'
            : page.guide;
    if (talk || page.ranking) action = '我来回答';
  }
  if (!started && !finished && page.ranking) label = '点「开始练习」，跟 Alex 看示范、聊设施。';
  if (practiced() && !finished) {
    label = '本页自练完成。开启 AI 私教可获得个性化反馈。';
    action = page === pages.at(-1) ? '查看回顾' : '下一页';
  }
  if (!teaching && started && !finished && !s.sorting && !practiced() && !voice && !read && talk) {
    action = '继续上课';
    label = '听老师接着提问，直接回答或选择书里的内容。';
  }
  if (voice)
    label = busy
      ? '老师正在思考…'
      : teacherBusy()
        ? '听老师说完，再接着回答。'
        : '正在听，请用英语回答。说完后稍停一下。';
  if (s.extending && talk && !finished && enabled) {
    label = '自由交流中 · 说说你的想法，简短回答就能回到原题。';
    action = '我来回答';
  }
  if (s.extending && talk && finished && enabled) {
    label = '主线已完成 · 可以继续聊，也可以直接翻页。';
    action = '继续聊';
  }
  $('#skip').textContent = page === pages.at(-1) ? '去回顾' : '跳过本页';
  $('#skip').hidden = !teaching || (finished && !s.extending) || practiced();
  if (finished && s.extending) $('#skip').textContent = page === pages.at(-1) ? '去回顾' : '下一页';
  $('#step').textContent =
    (enabled ? 'AI 私教' : '自练') +
    ' · ' +
    (s.sorting
      ? '设施排序'
      : read
        ? '跟读 ' + (s.read + 1) + ' / ' + page.lines.length
        : talk
          ? name + ' 和你对话'
          : '第 ' + (pages.indexOf(page) + 1) + ' 步 / ' + pages.length);
  $('#guide').textContent = isJa ? label.replaceAll('英语', '日语').replaceAll('英文', '日文') : label;
  $('#begin').textContent = voice ? '停止收音' : busy ? '老师正在思考…' : action;
  $('#begin').disabled = busy && !voice;
  $('#roleHint').hidden = !page.cues || read;
  $('#roleHint').disabled = busy;
  $('#askTutor').hidden = !enabled;
  $('#askTutor').disabled = busy;
  $('#help').hidden = !!page.cues && !read;
  $('#question').textContent = read ? s.line : page.question;
  $('#supplement').textContent = page.supplement || '';
  $('#supplement').hidden = !page.supplement || read;
  $('#help').textContent = read ? '重听' : '提示';
  $('#action').textContent = read
    ? '换一句'
    : talk
      ? '结束对话'
      : page.main === 'read'
        ? '跟读练习'
        : page.cues
          ? '角色对话'
          : '课堂对话';
  input.placeholder = read ? '请用麦克风跟读…' : isJa ? '用日语回答，或点麦克风…' : '用英语回答，或点麦克风…';
  $('#choices').replaceChildren();
  if (page.quiz && !read) quizGuide();
  $('#lesson').classList.toggle('quiz', !!page.quiz && !read);
}
function audioPrompt(fallback) {
  return s.task !== 'read' && page.listening?.[s.done.length] || fallback;
}
function quizGuide() {
  const i = s.done.length,
    q = page.quiz[i];
  $('#help').hidden = true;
  $('#action').textContent = '跟读练习';
  if (page.listening && q) $('#mode').textContent = '听音选择';
  if (!q) {
    if (s.explanation) $('#guide').textContent = s.explanation + ' 本页完成。';
    return;
  }
  $('#step').textContent = (page.listening ? '听辨练习 · ' : '选词练习 · ') + (i + 1) + ' / ' + page.quiz.length;
  $('#guide').textContent = s.explanation || (page.listening ? page.guide : '选一个表达补全句子，也可以用麦克风回答。');
  const hideCue = page.listening && (q[0] === '（　）' || q.slice(2, 4).every(v => /^[a-z]$/i.test(v)));
  $('#question').textContent = hideCue ? page.prompt : q[0];
  if (hideCue) $('#line').textContent = page.prompt;
  if (page.listening) $('#askTutor').hidden = true;
  $('#begin').textContent = voice ? '停止收音' : '我来说';
  for (const option of q.slice(2, 4)) {
    const b = document.createElement('button');
    b.textContent = option;
    b.onclick = () => answer(option);
    $('#choices').append(b);
  }
}
function quizAnswer(text, spoken) {
  const i = s.done.length,
    q = page.quiz[i];
  if (!q) return;
  const correct = q[2 + q[4]],
    full = q[0].replace('（　）', correct);
  const option = q
    .slice(2, 4)
    .find((o) => [o, q[0].replace('（　）', o)].some((x) => japaneseText(text) === japaneseText(x)));
  const ok = correct === option;
  s.task = 'talk';
  teaching = true;
  voice?.close();
  voice = null;
  $('#mic').classList.remove('on');
  s.explanation = option ? (ok ? '✓ ' : '再试一次 · ') + q[5] : '请说出其中一个选项，或直接点选。';
  if (spoken && !ok) s.explanation = '没有听清，可以再听一次或点选。';
  if (ok) mark(s.done, page.goals[i].id);
  s.history.push({ question: q[0], answer: text, reply: s.explanation });
  s.history = s.history.slice(-12);
  s.line = s.lastQuestion = page.quiz[s.done.length]?.[0] || full;

  render();
  if (s.done.length === page.quiz.length) {
    finishStep(page.listening ? (isJa ? "できました。" : "Well done! " + page.listening[i]) : full);
  } else {
    status(ok ? '回答正确，继续下一题。' : '请再试一次。');
    if (page.listening) return speak(audioPrompt(q[0]));
    if (!ok) return speak(q[0]);
    // The options can advance while the teacher still reads the completed sentence.
    const turnId = revision;
    $('#line').textContent = full;
    $('#mode').textContent = '第 ' + (i + 1) + ' 题 · 核对答案';
    const resumeQuiz = () => {
      if (turnId === revision) render();
    };
    speak(full, resumeQuiz, resumeQuiz);
  }
}
$('#begin').onclick = () => {
  if (voice) {
    $('#mic').click();
    return;
  }
  if (s.sorting) {
    s.sorting = false;
    render();
    status('');
    return;
  }
  if (page.quiz && s.task !== 'read' && s.done.length < page.goals.length) {
    $('#mic').click();
    return;
  }
  if (enabled && s.extending && s.task === 'talk') return $('#mic').click();
  const resume = !teaching && s.task === 'talk' && !practiced() && s.done.length < page.goals.length;
  teaching = true;
  if (resume) {
    task('talk');
    return;
  }
  if (s.task !== 'read' && (s.done.length === page.goals.length || practiced())) {
    if (page === pages.at(-1)) $('#review').click();
    else turn(1);
  } else if (s.task || (page.ranking && s.focus)) $('#mic').click();
  else task(page.main);
};
$('#roleHint').onclick = () => $('#help').click();
$('#help').onclick = () => {
  if (s.task === 'read') {
    cancel();
    speak(s.line);
    return;
  }
  if (page.cues) {
    if (busy) return;
    if (voice) {
      voice.close();
      voice = null;
      $('#mic').classList.remove('on');
      guide();
      status('听完提示，点麦克风回答。');
    }
    const hints = roleHints(page, s);
    const box = $('#ideas');
    box.replaceChildren();
    for (const { zh, en } of hints) {
      const option = document.createElement('button'),
        desc = document.createElement('small');
      desc.textContent = zh;
      option.append(desc, '▶  ' + en);
      option.onclick = () => {
        cancel();
        speak(en);
      };
      box.append(option);
    }
    $('#ideasPanel').showPopover();
    return;
  }
  cancel();
  const tip = currentStem();
  $('#tip').textContent = tip;
  $('#tip').hidden = false;
  speak(tip);
};
function render() {
  progress();
  const read = s.task === 'read',
    talk = s.task === 'talk';
  $('#who').textContent = read ? (isJa ? '聞いて復唱' : 'Listen & repeat') : page.person;
  $('.assist').textContent = read && page.cues ? page.person + ' · ' + page.cues[s.read] : '';
  $('#mode').textContent = read
    ? '跟读 ' + (s.read + 1) + '/' + page.lines.length
    : talk
      ? s.extending
        ? '自由交流'
        : labels[activity(page, isJa)]
      : page.zh;
  $('#line').textContent = (read ? null : page.quiz?.[s.done.length]?.[0]) || s.line || page.prompt;
  $('#play').title = isJa ? '播放日文示范' : '播放英文示范';

  $('#send').disabled = busy;
  guide();
  save();
}
function turn(dir) {
  if (flipping) return;
  const next = pages[pages.indexOf(page) + dir];
  if (!next) return;
  endExtension();
  save();
  stop();
  flipping = true;
  const id = epoch;
  view
    .flip(dir, () => {
      if (id === epoch) show(next);
      else show(page);
    })
    .finally(() => {
      flipping = false;
      if (teaching && id === epoch && !document.hidden && !panel.open && !host.open && !input.value) {
        if (!s.task && !s.history.length && !s.done.length) task(page.main);
        else {
          speak(audioPrompt($('#line').textContent));
          if (s.task === 'talk') promptLearner();
        }
      }
    });
}
function speechSynthesisSafe() {
  return window.speechSynthesis;
}
function speak(text, ended, failed) {
  if (enabled && user) {
    speakTeacher(
      text,
      s.task === 'talk' ? page.person : isJa ? '先生' : 'Alex',
      () => {
        guide();
        ended?.();
      },
      () => {
        guide();
        failed?.();
        status('Keepwork 语音不可用，点击喇叭重试');
      },
    );
    guide();
    return;
  }
  const synth = speechSynthesisSafe();
  if (!synth) {
    failed?.();
    status('浏览器无法朗读，请查看文字');
    return;
  }
  if (voice) {
    voice.speak(text, page.person === 'Jenna' ? 'Jenna' : 'teacher', lang);
    return;
  }
  synth.cancel();
  speech = new SpeechSynthesisUtterance(text);
  speech.lang = isJa
    ? /[ぁ-ヿ]/.test(text) || !/[，。]/.test(text)
      ? lang
      : 'zh-CN'
    : /[一-龥]/.test(text)
      ? 'zh-CN'
      : 'en-US';
  if (ended) speech.onend = ended;
  speech.rate = 0.9;
  speech.onerror = (e) => {
    failed?.();
    if (!['interrupted', 'canceled'].includes(e.error))
      status(isJa ? '请在系统中启用日语语音' : '请在系统中启用英语语音');
  };
  synth.speak(speech);
}
function endExtension() {
  if (!s?.extending) return;
  s.extending = false;
  s.sideTurns = 0;
  const gap = targets(page,s).open[0];
  s.line = s.lastQuestion = gap ? gap[2] || page.prompt : page.closing.en;
  voice?.close();
  voice = null;
  $('#mic').classList.remove('on');
}
function explore(o) {
  endExtension();
  cancel();
  s.focus = o.id;
  $('#ideasPanel').hidePopover();
  $('#tip').hidden = true;
  if (!s.seen.includes(o.id)) s.seen.push(o.id);
  if (s.sorting && !s.rank.includes(o.id) && s.rank.length < page.ranking) s.rank.push(o.id);
  if (!course.draft && !isJa && page.no === 10) {
    teaching = true;
    s.task = 'talk';
    s.line = s.lastQuestion = o.line;
    render();
    speak(s.line);
    status('选好话题了，说说你自己的经历。');
    return;
  }
  if (page.quiz && s.task !== 'read') {
    speak(o.line);
    render();
    status(o.zh + ' · ' + o.line);
    return;
  }
  s.line = o.line;
  status('');
  render();
  speak(o.label + '. ' + o.line);
  $('#mode').textContent = o.label + ' · ' + o.zh;
  if (s.sorting) {
    status('我的排序　' + s.rank.map((id) => page.objects.find((x) => x.id === id).label).join(' › '));
    if (s.rank.length === page.ranking) {
      s.sorting = false;
      if (!s.side.includes('rank')) s.side.push('rank');
      s.line =
        'Why did you put the ' + page.objects.find((x) => x.id === s.rank[0]).label.toLowerCase() + ' first?';
      render();
    }
    return;
  }
  if (s.task === 'read') {
    s.task = '';
    render();
    $('#mode').textContent = o.label + ' · ' + o.zh;
  }
  timer = setTimeout(() => {
    if (
      s.done.length !== page.goals.length &&
      !busy &&
      !input.value &&
      !voice &&
      !panel.open &&
      !host.open &&
      !document.hidden
    ) {
      s.line = 'What do people use the ' + o.label.toLowerCase() + ' for?';
      if (!page.ranking)
        s.line =
          s.task === 'talk'
            ? page.quiz?.[s.done.length]?.[0] || s.lastQuestion || page.opener || page.prompt
            : page.prompt;
      render();
      if (enabled || teaching) speak(s.line);
      if (s.task === 'talk') promptLearner();
    }
  }, 5500);
}
function task(id) {
  endExtension();
  cancel();
  s.sorting = false;
  $('#ideasPanel').hidePopover();
  $('#tip').hidden = true;
  if (id === 'read') {
    voice?.close();
    voice = null;
    $('#mic').classList.remove('on');
    if (s.task !== 'read') {
      s.returnTask = s.task;
      s.returnLine = s.line || page.prompt;
    }
    if (s.task !== 'read' && s.focus) {
      const selected = page.objects.find((o) => o.id === s.focus);
      const index = page.lines.indexOf(selected?.line);
      if (index >= 0 && !s.side.includes('read' + index)) s.read = index;
      else if (page.ranking) s.read = 1;
    }
    s.task = 'read';
    s.line = practiceLine();
    render();
    speak(s.line);
    status(page.cues?.[s.read] ? page.person + ' · ' + page.cues[s.read] : '听示范后点击麦克风跟读');
  } else {
    s.line =
      s.task === 'read' && s.returnTask === 'talk'
        ? s.returnLine
        : page.quiz?.[s.done.length]?.[0] || s.lastQuestion || page.opener || page.prompt;
    s.task = 'talk';
    render();
    const intro = teaching && page.intro && !s.focus && !s.history.length;
    if (intro) {
      const item = page.objects.find((o) => o.id === page.intro.target);
      document.querySelector('[data-id="' + item.id + '"]')?.classList.add('spotlight');
      $('#line').textContent = page.intro.example + ' ' + s.line;
    }
    if (intro && prefers('fast')) {
      s.line = 'Which facility matters most to you, and what do you use it for?';
      $('#line').textContent = s.line;
    }
    const bridgeCue = !course.draft && !s.history.length && !page.cues && !page.quiz && prefers('zh')
      ? (isJa ? ['先打个招呼，告诉我怎么称呼你。','今天想先练习表达立场，还是说明判断依据？']
        : ['先聊聊你平时在哪里工作或学习。', '', '先描述现在的办公环境，再聊理想的样子。'])[page.no-1]
      : '';
    speak(
      (prefers('zh') && intro ? '先说你最重视的设施。 ' : bridgeCue ? bridgeCue + ' ' : '') +
        (intro && !prefers('fast') ? page.intro.example + ' ' + s.line : audioPrompt(s.line)),
    );
    status(
      page.quiz
        ? '选择合适的表达，或直接说出来。'
        : page.roleTip || (page.ranking ? '直接回答或点设施听例句' : '用自己的话回答'),
    );
    promptLearner();
  }
}
function mark(list, id) {
  if (!list.includes(id)) list.push(id);
}
const words = (t) =>
  isJa
    ? Array.from(japaneseText(t).replace(/[^ぁ-ゟ一-龥ー]/gu, ''))
    : t
        .toLowerCase()
        .replace(/[’']/g, '')
        .match(/[a-z]+/g) || [];
async function readingFeedback(target, transcript) {
  const state = s,
    id = epoch,
    rev = revision;
  const completion = page.lines.length > 2 || page.lines.some(line => line.includes(', '))
    ? '这一组练完了。' : '两句都读全了。';
  const choices = Object.entries(page.coaching).filter(([key]) => !prefers('sounds') || key !== 'meaning');
  const fast = prefers('fast'),
    detail = prefers('detail');
  let focus = !prefers('sounds') && page.coaching.meaning ? 'meaning' : choices[0][0];
  const online = enabled && bridge && connected && user;
  if (online) {
    state.line = completion;
    busy = true;
    render();
    status('已完成跟读，老师正在点评…');
    try {
      const result = await bridge.ask(
        {
          activity: 'read',
          target,
          transcript,
          matched: true,
          lines: page.lines,
          choices: Object.fromEntries(choices),
          previousCue: prefers('sounds') ? 'stress' : null,
        },
        teacherPrompt('read'),
      );
      if (choices.some(([key]) => key === result.focus)) focus = result.focus;
    } catch {
      /* Use a lesson-authored cue even if the online selector is unavailable. */
    } finally {
      if (id === epoch) {
        busy = false;
        render();
      }
    }
  }
  if (id !== epoch || rev !== revision) return;
  const tip = page.coaching[focus];
  state.line =
    completion +
    (fast ? tip.line.split('。')[0] + '。' : tip.line) +
    (detail ? '听一遍示范。' + tip.sample + '.' : '');
  const zh = state.line;
  if (tip.ja && !prefers('zh'))
    state.line =
      '二つとも読めましたね。' + tip.ja + (detail ? 'もう一度聞いてみましょう。' + tip.sample + '。' : '');
  state.feedback = { reply: state.line, zh };
  render();
  finishStep(state.line);
}
function repeat(text, spoken) {
  const targetLine = practiceLine();
  const expected = words(targetLine),
    heard = words(text);
  const match = expected.join(' ') === heard.join(' ');
  if (!expected.length || !match || !spoken) {
    status(
      !spoken
        ? '文字练习不计跟读，请点击麦克风朗读'
        : '再试一次 · 没听清，听示范后再读一次。',
    );
    if (spoken && enabled) {
      speak((isJa ? 'もう一度聞いてください。' : prefers('zh') ? '再听一遍。' : 'Listen again. ') + targetLine);
    }
    guide();
    return;
  }
  mark(s.side, 'read' + s.read);
  s.repeats ||= {};
  s.repeats[s.read] = practiceLine();
  if (page.main === 'read') mark(s.done, page.goals[s.read].id);
  const complete = page.lines.every((_, i) => s.side.includes('read' + i));
  if (complete) mark(s.side, 'read');
  s.read = (s.read + 1) % page.lines.length;
  if (!complete && s.side.includes('read' + s.read))
    s.read = page.lines.findIndex((_, i) => !s.side.includes('read' + i));
  if (complete) {
    s.task = s.returnTask || '';
    s.line = s.returnLine || page.prompt;
    status('跟读完成 ✓　可以继续对话');
    if (page.main === 'read' && (isJa || teaching || enabled)) {
      return readingFeedback(targetLine, text);
    }
  } else {
    s.line = practiceLine();
    status(page.cues?.[s.read] ? page.person + ' · ' + page.cues[s.read] : '内容匹配 ✓　示范后请跟读下一句');
    const current = cue;
    const model =
      !course.draft && !isJa && page.no === 5 && s.read === 1 && prefers('sounds')
        ? '第一句读全了。下一句，注意重读 week。 ' + s.line
        : s.line;
    speak(model, () => {
      if (teaching && current === cue && !voice && spoken) later(350, () => $('#mic').click());
    });
  }
  render();
}
async function answer(text, spoken = false) {
  if (!text || busy || flipping) return;
  cancel();
  input.value = '';
  $('#ideasPanel').hidePopover();
  $('#tip').hidden = true;
  if (s.task === 'talk' || (isJa && s.task !== 'read')) teaching = true;
  if (s.task === 'read') return repeat(text, spoken);
  if (page.quiz) return quizAnswer(text, spoken);
  const target = s,
    p = page,
    id = epoch,
    rev = revision,
    session = data;
  const question = s.line || p.prompt;
  const policy = planTurn(p, target, session, text, isJa, freeShare(), prefers('fast'), spoken);
  const entry = { question, answer: text };
  target.history.push(entry);
  target.history = target.history.slice(-12);
  save();
  const live = enabled && connected && bridge && user;
  if (!live) {
    s.task = 'talk';
    s.line = localFollow(text);
    if (words(text).length) s.round++;
    if (practiced() && voice) {
      voice.close();
      voice = null;
      $('#mic').classList.remove('on');
    }
    s.lastQuestion = s.line;
    render();
    if (teaching && practiced()) finishStep(s.line);
    else {
      speak(s.line);
      status('自练 · 登录并开启 AI 私教后，老师会根据你的回答给出评价');
      promptLearner();
    }
    return;
  }
  busy = true;
  render();
  status('你说 · ' + text);
  try {
    const { goals, known } = targets(p, target);
    const transfer = pages.filter((x) => x !== p && x.transferFrom?.includes(p.no) && x.main === 'talk');
    const result = await bridge.ask(
      {
        policy,
        role: p.role,
        finalPage: p === pages.at(-1),
        teacherName: p.person,
        known,
        goals,
        nextGoal: goals[0]?.id,
        transfer: transfer.flatMap((x) => x.goals.filter((g) => !session.pages[x.no].done.includes(g.id))),
        viewed: p.objects.find((x) => x.id === target.focus)?.label,
        prior: target.history.slice(-5, -1).map((t) => ({ question: t.question, answer: t.answer })),
        latest: entry,
      },
      teacherPrompt(p.cues ? 'role' : 'talk'),
      (line) => {
        if (id === epoch && revision === rev && data === session && enabled && user)
          prepareTeacher(removeTeacherAddress(line, p.person), p.person);
      },
    );
    if (data !== session) return;
    if (
      words(text).length >= (isJa ? 2 : 1) &&
      !pages.some((x) =>
        [...x.lines, ...Object.values(session.pages[x.no].repeats || {})].some(
          (l) => !(course.draft && !isJa && p.main === 'talk' && words(l).length === 1) && words(l).join(' ') === words(text).join(' '),
        ),
      )
    ) {
      if (p.main === 'talk') {
        const explicit = p.goals.filter((g) => g.accept?.test(text.replace(/\s/g, ''))).map((g) => g.id);
        credit(p, target, [...result.met, ...explicit]);
      }
      for (const other of transfer)
        credit(
          other,
          session.pages[other.no],
          result.met.filter((id) => other.goals.some((g) => g.id === id)),
        );
      if (p.main !== 'talk') mark(target.side, 'talk');
    }
    if (
      p.ranking &&
      prefers('zh') &&
      !/[一-龥]/.test(result.reply) &&
      !result.advance &&
      !target.done.includes('priority')
    ) {
      const cue =
        target.evidence?.includes('facility') && !target.evidence.includes('why')
          ? '说说你的理由。'
          : '试着用一句话回答。';
      result.reply = cue + result.reply;
      if (result.zh) result.zh = cue + result.zh;
    }
    const finished = teaching && p.main === 'talk' && target.done.length === p.goals.length;
    const wantsExtension = result.extend;
    result.extend = teaching && mayExtend(policy, result, finished, prefers('fast'), freeShare());
    if (!finished && !result.extend && (wantsExtension || (policy.extending && !/[?？]/.test(result.reply)))) result.advance = true; // restore missing goal
    if (p.main === 'talk') reconcile(p, target, result, isJa, p === pages.at(-1));
    if (id === epoch && revision === rev) {
      remember(session, p.no, policy, text, result);
      coach(session, p, target, policy, result, finished, isJa, prefers('fast'));
    }
    entry.reply = result.reply;
    entry.zh = result.zh;
    save();
    if (id !== epoch || revision !== rev) {
      progress();
      return;
    }
    s.task = 'talk';
    s.line = s.lastQuestion = result.reply;
    status('你说 · ' + text);
    if (finished && !s.extending) finishStep(s.line);
    else {
      speak(s.line);
      promptLearner();
    }
  } catch (err) {
    if (id === epoch && rev === revision) stopTeacher();
    if (id === epoch) status(err instanceof SyntaxError ? '老师回复格式异常，请稍后继续' : err.message);
  } finally {
    if (id === epoch) {
      busy = false;
      if (rev !== revision) status('');
      render();
    }
  }
}
$('form').onsubmit = (e) => {
  e.preventDefault();
  answer(input.value.trim());
};
input.oninput = cancel;
$('#spread').addEventListener('pointerdown', interrupt);
$('#play').onclick = () => {
  cancel();
  speak(audioPrompt($('#line').textContent));
};
$('#action').onclick = () => {
  if (page.quiz && s.task !== 'read') return task('read');
  if (s.task === 'read') {
    s.read = (s.read + 1) % page.lines.length;
    task('read');
  } else if (s.task === 'talk') {
    cancel();
    endExtension();
    s.task = '';
    s.line = page.prompt;
    render();
    status('');
  } else task(page.main);
};
$('#prev').onclick = () => turn(-1);
$('#next').onclick = () => turn(1);
$('#mic').onclick = async () => {
  cancel();
  if (voice) {
    voice.close();
    voice = null;
    $('#mic').classList.remove('on');
    guide();
    status('');
    return;
  }
  const id = epoch;
  try {
    const { createClassroomVoice } = await import('../../../js/teaching/tutor_world_voice.js');
    if (epoch !== id || voice) return;
    voice = createClassroomVoice((e) => {
      if (id !== epoch) return;
      if (e.kind === 'error') {
        voice = null;
        $('#mic').classList.remove('on');
        guide();
        status(e.text);
      }
      if (e.kind === 'interim') {
        stopTeacher();
        interrupt();
        guide();
        status(e.text);
      }
      if (e.kind === 'listening') status('正在听 · 再点麦克风关闭');
      if (e.kind === 'answer') {
        if (busy) {
          input.value = e.text;
          cancel();
          status('上一轮回复中，已保留草稿');
          return;
        }
        if (s.task === 'read') {
          voice?.close();
          voice = null;
          $('#mic').classList.remove('on');
        }
        answer(e.text, true);
      }
    });
    voice.listen(lang);
    guide();
    $('#mic').classList.add('on');
  } catch {
    voice = null;
    guide();
    status('语音不可用，请用 Chrome 打开本地课堂或打字');
  }
};
function modal(title) {
  cancel();
  voice?.close();
  voice = null;
  $('#mic').classList.remove('on');
  panel.classList.remove('original');
  $('#content').replaceChildren();
  add('h2', title);
  panel.showModal();
}
function add(tag, text, handler, cls = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  if (handler) el.onclick = handler;
  $('#content').append(el);
  return el;
}
function button(text, handler) {
  return add('button', text, handler, 'pill');
}
document.querySelectorAll('.close').forEach((el) => (el.onclick = () => el.parentNode.close()));
$('#source').onclick = () => {
  modal((course.draft ? 'PPT · ' : isJa ? 'N2 · ' : 'L8 · ') + page.no + '　' + page.zh);
  panel.classList.add('original');
  const original = $('#slide').cloneNode();
  original.removeAttribute('id');
  if (!course.draft || page.image) $('#content').append(original);
  if (course.draft) add('p', page.source);
  add('p', page.question);
  if (page.supplement) add('p', page.supplement);
  if (page.bank) {
    add('h3', '词汇与句型 · 点击听示范');
    for (const [en, zh] of page.bank) button(en + ' · ' + zh, () => speak(en));
  }
  add('p', '主线 · ' + page.goals.map((g) => g.label).join('，') + '。选择人物上方的感叹号开始。');
  if (page.ranking) {
    add('p', page.frameList.join('\n'));
    button('支线 · 选出前三项', () => {
      s.rank = [];
      s.sorting = true;
      s.task = '';
      panel.close();
      status('按喜好顺序点三个不同的房间');
      render();
    });
  }
  button('朗读原题', () => speak(page.question));
  button('跟读练习', () => {
    panel.close();
    task('read');
  });
};
// Pause grading even on read/quiz pages. Closing returns to exactly the same exercise.
$('#askTutor').onclick = () => {
  modal('问老师 · ' + page.zh);
  const question = add('textarea', '');
  question.placeholder = '可以用中文问，例如「这两个表达有什么区别？」';
  question.maxLength = 400;
  question.setAttribute('aria-label', '向老师提问');
  const prior = [];
  const send = button('提问', async () => {
    const text = question.value.trim();
    if (!text || send.disabled) return;
    send.disabled = true;
    const rev = revision;
    const row = add('p', '老师正在思考…');
    try {
      const response = await bridge.ask(
        {
          activity: 'question',
          prompt: page.quiz?.[s.done.length]?.[0] || s.line || page.prompt,
          focus: page.role,
          prior: prior.slice(-2),
          question: text,
        },
        teacherPrompt('talk'),
      );
      if (revision !== rev || !panel.open || !row.isConnected) return;
      prior.push({ question: text, answer: response.reply });
      row.textContent =
        text +
        '\n' +
        response.reply +
        (response.zh && response.reply !== response.zh ? '\n' + response.zh : '');
      if (question.value.trim() === text) question.value = '';
      button('听示范', () => speak(response.reply));
      speak(response.reply);
    } catch (err) {
      row.textContent = err.message;
    } finally {
      send.disabled = false;
    }
  });
  panel.addEventListener(
    'close',
    () => {
      stopTeacher();
      question.value = '';
    },
    { once: true },
  );
  question.focus();
};
$('#review').onclick = () => {
  modal('学习回顾　' + $('#score').textContent);
  if (data.turns?.main) {
    const total = data.turns.main + data.turns.free;
    add(
      'p',
      '对话页 · 教材提问 ' +
        data.turns.main +
        ' 轮，自由追问 ' +
        data.turns.free +
        ' 轮（约 ' +
        Math.round((100 * data.turns.free) / total) +
        '%）。',
    );
  }
  if (data.memories?.length) {
    add('h3', '你聊过的话题');
    for (const m of data.memories.slice(-3)) add('p', '第 ' + m.no + ' 页 · ' + m.detail);
  }
  if (data.fixes?.some(f => f.source === 'typed')) {
    add('h3', '表达回顾 · 点按听示范');
    for (const f of data.fixes.filter(f => f.source === 'typed')) {
      add('p', '第 ' + f.no + ' 页 · ' + f.before + ' → ' + f.after + '\n' + f.why);
      button('播放 · ' + f.after, () => speak(f.after));
    }
  }
  const pending = pages.flatMap((p) => p.goals.filter((g) => !data.pages[p.no].done.includes(g.id)));
  add(
    'p',
    pending.length
      ? '还可练习 ' + pending.length + ' 项 · ' + pending[0].label + '。点击对应书页继续。'
      : course.draft
        ? '全部 ' + pages.length + ' 页已完成。'
        : isJa
          ? '全部 16 页已完成。打开练习记录，回顾你的例句。'
          : '十页主线全部完成。打开练习记录，回顾你是怎样描述工作环境的。',
  );
  for (const p of pages) {
    const st = data.pages[p.no];
    const row = add(
      'button',
      '',
      () => {
        panel.close();
        if (page !== p) turn(pages.indexOf(p) - pages.indexOf(page));
      },
      'row',
    );
    const title = document.createElement('b');
    title.textContent = p.no + '　' + p.zh + '　·　探索 ' + st.seen.length + '/' + p.objects.length;
    row.append(title);
    if (st.side.length) {
      const side = document.createElement('small');
      side.textContent =
        '已练习 · ' +
        [
          st.side.includes('rank') ? '设施排序' : '',
          st.side.includes('read') ? '跟读' : '',
          st.side.includes('talk') ? (p.cues ? '角色扮演' : '课堂对话') : '',
        ]
          .filter(Boolean)
          .join(' / ');
      if (side.textContent !== '已练习 · ') row.append(side);
    }
    for (const g of p.goals) {
      const el = document.createElement('small');
      el.textContent = (st.done.includes(g.id) ? '✓ ' : '○ ') + g.label;
      row.append(el);
    }
  }
  add('p', user ? '按当前账号保存在本浏览器' : '访客进度保存在本浏览器，登录后切换至个人记录。');
  button('打开学生课本', () => {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.json';
    picker.onchange = async () => {
      try {
        const file = picker.files[0];
        if (!file) return;
        const b = JSON.parse(await file.text());
        if (b.format !== 'language-book/1') throw Error('请使用制课台导出的学生课本。');
        const { studentEdition } = await import('./author.js');
        const { draft } = await import('./drafts.js');
        const edition = studentEdition(b);
        await draft(edition.id, edition);
        location.href = 'index.html?draft=' + edition.id;
      } catch (e) {
        add('p', '无法打开课本 · ' + e.message);
      }
    };
    picker.click();
  });
  button('查看练习记录', () => {
    modal('本轮练习记录');
    for (const p of pages) {
      add('h3', p.no + '　' + p.zh);
      for (const line of Object.values(data.pages[p.no].repeats || {})) add('p', '跟读 ✓ ' + line);
      for (const t of data.pages[p.no].history)
        add('p', t.question + '\n→ ' + t.answer + (t.reply ? '\n' + t.reply : ''));
    }
  });
  button('重新开始', () => {
    modal('从第 ' + pages[0].no + ' 页重新开始？');
    add('p', '本轮记录将保留在本机，新一轮进度从零开始。');
    button('确定重新开始', () => {
      try {
        localStorage.setItem(key() + ':last', JSON.stringify(data));
        localStorage.removeItem(key());
      } catch {
        status('本机无法保存，未重置');
        return;
      }
      restore(user);
    });
  });
  let previous;
  try {
    previous = localStorage.getItem(key() + ':last');
  } catch {}
  if (previous)
    button('上一轮回顾', () => {
      const last = JSON.parse(previous);
      modal('上一轮回顾');
      for (const p of pages)
        add(
          'p',
          p.zh +
            '　主线 ' +
            last.pages[p.no].done.length +
            '/' +
            p.goals.length +
            '　探索 ' +
            last.pages[p.no].seen.length +
            '/' +
            p.objects.length,
        );
    });
};
function connection(ready, id) {
  connected = ready;
  if (!ready || !id) enabled = false;
  $('#connect').textContent = enabled ? 'AI 私教 · 在线' : id ? '开启 AI 私教' : '登录 AI 私教';
  if (ready && loginPending) {
    loginPending = false;
    if (!id) {
      host.showModal();
      bridge?.login();
    }
  }
  guide();
  if (id && host.open) {
    host.close();
    status('登录成功，点击开启 AI 私教');
  }
}
$('#connect').onclick = () => {
  cancel();
  if (!connected) {
    loginPending = true;
    setTimeout(() => (loginPending = false), 10000);
    status('AIChat 暂未连接，可继续自练');
    return;
  }
  if (!user) {
    host.showModal();
    bridge?.login();
    return;
  }
  endExtension();
  enabled = !enabled;
  connection(connected, user);
  status(enabled ? '实时对话已开启，回答将发送到 AIChat' : '已切换为自练');
  if (enabled) {
    teaching = true;
    if (!s.task) task(page.main);
    else {
      speak(audioPrompt($('#line').textContent));
      if (s.task === 'talk') promptLearner();
    }
  }
  guide();
};
restore();
translations(() =>
  Object.values(data.pages).flatMap((p) => (p.feedback ? [...p.history, p.feedback] : p.history)),
);
attach($('iframe'), restore, connection)
  .then((api) => (bridge = api))
  .catch(() => status('离线自练 · AIChat 不可用'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stop();
    guide();
    save();
  }
});
window.addEventListener('pagehide', () => {
  stop();
  save();
});
