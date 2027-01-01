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
let selected = new Set(),
  storageKey;
export function teacherProfile(key) {
  storageKey = key;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {}
  selected = new Set(Object.keys(styles).filter((id) => Array.isArray(saved) && saved.includes(id)));
  paint();
}
function paint() {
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
      : [
          'Use one short conversational sentence. Do not quote the learner back verbatim or add a lecture.',
        ]),

    'The learner alone turns pages. Never announce an automatic transition.',
  ]
    .join('\n')
    .replaceAll('English', isJa ? 'Japanese' : 'English');
}
