import { isJa } from './course.js';
const styles = {
  zh: [
    '更多中文',
    '先用简短中文搭桥，再用英语提问。',
    'For tutoring include a short natural Chinese cue before the English question. Keep practice sentences in English.',
  ],
  sounds: [
    '偏重读音',
    '跟读时点拨重音、连读或停顿。',
    'For reading give one concrete stress, linking or phrasing model from the target. No phonetic evaluation or claim about actual pronunciation.',
  ],
  detail: [
    '讲得更细',
    '围绕一个难点补充解释或例子。',
    'Give one concrete example or explain one phrase. Keep the explanation concise.',
  ],
  fast: [
    '更快完成',
    '合并相关提问，达到目标就收尾。',
    'Minimize turns. Combine related targets in one short prompt. No extra drilling or optional questions. Keep all assessment requirements.',
  ],
};
if (isJa) {
  styles.zh[1] = '先用简短中文搭桥，再用日语提问。';
  styles.sounds[1] = '跟读时点拨长音、促音或停顿。';
  styles.sounds[2] = 'Model Japanese mora timing or phrasing without judging pronunciation.';
}
const presets = { 自然陪练: [], 双语老师: ['zh', 'detail'], 口语教练: ['sounds'], 高效老师: ['fast'] };
const byId = (id) => document.getElementById(id);
let share = null;
export const freeShare = () => share;
function paintShare() {
  const fast = selected.has('fast');
  const range = byId('freeShare');
  range.value = share ?? 40;
  range.disabled = byId('adaptive').disabled = fast;
  byId('adaptive').setAttribute('aria-pressed', !fast && share === null);
  const value = fast ? '0% · 快速模式' : share === null ? '随回答调整' : share + '%';
  byId('freeValue').textContent = value;
  range.setAttribute('aria-valuetext', value);
  byId('freeNote').textContent = fast
    ? '更快完成已暂停自由追问，关闭后恢复原设置。'
    : (share === null
        ? '回答越丰富，越会顺着聊。'
        : !share
          ? '按教材一步步练。'
          : share < 40
            ? '以教材为主，偶尔聊聊。'
            : share < 60
              ? '围绕你的经历多聊几句。'
              : share === 80 ? '主线中途也能顺着聊，再回到原题。' : '适合想深入交流的学习者。') + '按对话页老师提问轮次估算，不计时。简短回应即可收尾。';
}
function adjust(value) {
  share = value;
  try {
    localStorage.setItem(storageKey + ':share', JSON.stringify(value));
  } catch {}
  paintShare();
}
byId('freeShare').oninput = (e) => adjust(Number(e.target.value));
byId('adaptive').onclick = () => adjust(null);
let selected = new Set(),
  storageKey;
export function teacherProfile(key) {
  storageKey = key;
  let saved;
  share = null;
  try {
    const value = JSON.parse(localStorage.getItem(key + ':share'));
    if (Number.isInteger(value) && value >= 0 && value <= 80) share = value;
  } catch {}
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {}
  selected = new Set(Object.keys(styles).filter((id) => Array.isArray(saved) && saved.includes(id)));
  paint();
}
function paint() {
  paintShare();
  const active = Object.keys(presets).find(
    (p) => presets[p].length === selected.size && presets[p].every((x) => selected.has(x)),
  );
  byId('teacherName').textContent = active || '自定义老师';
  byId('teacherCount').textContent = selected.size ? ' · ' + selected.size : '';
  for (const b of byId('profiles').children) b.setAttribute('aria-pressed', b.textContent === active);
  for (const b of byId('traits').children) b.setAttribute('aria-pressed', selected.has(b.dataset.id));
  byId('selected').textContent = selected.size
    ? [...selected].map((x) => styles[x][0]).join(' · ')
    : (isJa ? '日语' : '英语') + '为主，必要时用中文提示';
}
function choose(ids) {
  selected = new Set(ids);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...selected]));
  } catch {}
  paint();
}
for (const [name, ids] of Object.entries(presets)) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => choose(ids);
  byId('profiles').append(b);
}
for (const [id, [title, description]] of Object.entries(styles)) {
  const b = document.createElement('button');
  b.dataset.id = id;
  const label = document.createElement('b');
  label.textContent = title;
  const note = document.createElement('small');
  note.textContent = description;
  b.append(label, note);
  b.onclick = () => {
    const ids = new Set(selected);
    if (ids.has(id)) ids.delete(id);
    else {
      if (id === 'fast') ids.delete('detail');
      if (id === 'detail') ids.delete('fast');
      ids.add(id);
    }
    choose(ids);
  };
  byId('traits').append(b);
}
export const prefers = (id) => selected.has(id);
export function teacherPrompt(activity) {
  const mode =
    activity === 'role'
      ? 'Stay in character as the assigned conversation partner in the current scene. Respond to meaning, not mistakes. Never grade, praise language, teach pronunciation or correct minor errors. Only ask for clarification if meaning is genuinely blocked. Keep the conversation in English; if the learner asks for help or is stuck, a very brief Chinese aside is allowed. These rules override all style tags.'
      : activity === 'read'
        ? 'Choose exactly one provided coaching focus from the reading text. Prefer a different focus from the previous cue. You have text, not sound. Never assess pronunciation. Output only the focus ID as JSON.'
        : 'Be a supportive tutor. Use natural English for practice. The learner speaks Simplified Chinese; use brief Chinese scaffolding when useful.';
  return [
    ...[...selected].filter((id) => activity !== 'role' || id === 'fast').map((id) => styles[id][2]),
    mode,
    ...((selected.has('detail') && activity === 'talk') || activity === 'read'
      ? []
      : ['Keep ordinary turns brief. Allow a short explanation and example for questions or grammar.']),

    'The learner alone turns pages. Never announce an automatic transition.',
  ]
    .join('\n')
    .replaceAll('English', isJa ? 'Japanese' : 'English');
}
