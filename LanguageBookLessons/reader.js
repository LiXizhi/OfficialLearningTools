import { labels, activity } from './coaching.js';
import { course, isJa } from './course.js';
import { createStage } from './stage.js';

export const $ = (s) => document.querySelector(s);
const paths = {
  book: 'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',
  talk: 'M3 4h18v13H11l-6 4v-4H3ZM7 10h.2M12 10h.2M17 10h.2',
  free: 'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 2v3m5-3v3',
  explain: 'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14',
  review: 'M10 3l2 7 7 2-7 2-2 7-2-7-6-2 6-2ZM19 2v6m-3-3h6',
  role: 'M2 4h12v7a6 6 0 0 1-12 0ZM5 8h1m4 0h1m-5 4q2 2 4 0M16 8h6v7a6 6 0 0 1-10 4',
  send: 'M4 12h16m-7-7 7 7-7 7',
};
const icon = (id) =>
  '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  paths[id] +
  '"/></svg>';
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const book = $('#spread'),
  scene = $('#scene'),
  canvas = $('#paper');
const clamp = (x) => Math.min(1, Math.max(0, x));
export function reader({ turn, move, explore, task }) {
  let page,
    land,
    offset = 0,
    max = 0,
    gesture,
    ignore = false,
    turning = false,
    stage,
    failed = false;
  function position(id, x, y) {
    const el = id === 'teacher' ? land.querySelector('.actor') : land.querySelector('[data-id="' + id + '"]');
    if (!el) return;
    const bound = (el.offsetWidth / 2 + 5) / book.clientWidth;
    el.style.left = 100 * Math.max(bound, Math.min(1 - bound, x)) + '%';
    el.style.top = 100 * clamp(y) + '%';
  }
  function fallback(error) {
    failed = true;
    book.classList.add('fallback');
    $('#status').textContent = '3D 渲染不可用，已切换为原课件练习';
    console.warn('LifeStory renderer:', error.message);
  }
  try {
    stage = createStage(canvas, position, fallback);
  } catch (e) {
    fallback(e);
  }
  function pan(x) {
    offset = clamp(x);
    stage?.pan(offset);
    $('#scroll').textContent = offset > 0.98 ? '↑ 回到开头' : '↕ 前后拖动';
    move(offset);
  }
  function show(p, state) {
    page = p;
    max = p.length > 600 ? Math.max(190, book.clientHeight * 0.62) : 0;
    offset = state.scroll || 0;
    $('#scroll').hidden = !max;
    $('#scroll').textContent = offset > 0.98 ? '↑ 回到开头' : '↕ 前后拖动';
    $('#chapter').textContent =
      'PPT ' + String(p.no).padStart(2, '0') + ' / ' + course.pages.length + '   ·   ' + p.zh;
    $('h1').textContent = p.title;
    $('#slide').hidden = !!course.draft && !p.image;
    if (course.draft) {
      $('#source span').textContent = p.image ? '查看原 PPT　↗' : '查看课件文字　↗';
      if (p.image) $('#slide').src = p.image;
      else $('#slide').removeAttribute('src');
    } else
      $('#slide').src = (isJa ? './slides/n2-' : './slides/l8-') + String(p.no).padStart(2, '0') + '.jpg';
    $('#slide').alt = '原课件第 ' + p.no + ' 页 · ' + p.question;
    $('#question').textContent = p.question;
    scene.innerHTML = '<div class="land"></div>';
    land = scene.firstChild;
    for (const o of p.objects) {
      const el = document.createElement('button');
      el.className = 'room';
      el.dataset.id = o.id;
      el.innerHTML = '<span class="label"></span>';
      el.firstChild.textContent = o.label;
      el.onclick = () => explore(o);
      land.append(el);
    }
    const actor = document.createElement('div');
    actor.className = 'actor';
    actor.innerHTML = '<div class="tools"></div>';
    land.append(actor);
    for (const [id, name] of [
      ['read', '跟读'],
      ['talk', p.quiz ? '选词练习' : labels[activity(p, isJa)]],
    ]) {
      const el = document.createElement('button');
      el.className = id === p.main ? 'main' : '';
      el.title = (id === p.main ? '主线 · ' : '支线 · ') + name;
      el.setAttribute('aria-label', el.title);
      el.dataset.task = id;
      el.innerHTML =
        icon(id === 'read' ? 'mic' : activity(p, isJa) === 'guided' ? 'talk' : activity(p, isJa)) + '<i></i>';
      el.onclick = () => task(id);
      actor.firstChild.append(el);
    }
    if (!turning) stage?.open(p, offset);
    update(state);
  }
  function update(s) {
    if (!turning) stage?.select(s.focus);
    for (const el of land.querySelectorAll('.room')) {
      el.classList.toggle('seen', s.seen.includes(el.dataset.id));
      el.classList.toggle('active', s.focus === el.dataset.id);
      const rank = s.rank.indexOf(el.dataset.id);
      if (rank >= 0) el.querySelector('.label').dataset.rank = String(rank + 1);
      else delete el.querySelector('.label').dataset.rank;
    }
    for (const el of land.querySelectorAll('[data-task]')) {
      const id = el.dataset.task;
      el.classList.toggle('chosen', id === s.task);
      el.lastChild.textContent = (
        id === page.main ? s.done.length === page.goals.length : s.side.includes(id)
      )
        ? '✓'
        : id === page.main
          ? '!'
          : '';
    }
    $('#progress').innerHTML =
      '探索 ' +
      s.seen.length +
      '/' +
      page.objects.length +
      ' ' +
      page.objects.map((o) => '<i class="' + (s.seen.includes(o.id) ? 'done' : '') + '"></i>').join('') +
      '　主线 ' +
      s.done.length +
      '/' +
      page.goals.length;
  }

  async function flip(dir, commit) {
    if (turning) return;
    turning = true;
    try {
      if (!stage || failed) commit();
      else await stage.flip(dir, 0, commit);
    } finally {
      turning = false;
      if (!failed) stage?.pan(offset);
    }
  }
  canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect();
    const id = stage?.pick((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    const obj = page.objects.find((o) => o.id === id);
    if (obj) explore(obj);
    if (id === 'teacher') task(page.main);
  };
  book.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || turning || e.button !== 0) return;
    ignore = false;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, offset };
  });
  book.addEventListener('pointermove', (e) => {
    if (!gesture || gesture.id !== e.pointerId) return;
    const x = e.clientX - gesture.x,
      y = e.clientY - gesture.y;
    if (!gesture.axis && Math.hypot(x, y) > 9) {
      gesture.axis = Math.abs(x) > Math.abs(y) * 1.25 ? 'x' : 'y';
      book.setPointerCapture(e.pointerId);
      ignore = true;
    }
    if (gesture.axis === 'y' && max) pan(gesture.offset - y / max);
  });
  book.addEventListener('pointerup', (e) => {
    if (gesture?.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x;
    if (gesture.axis === 'x' && Math.abs(dx) > Math.min(84, book.offsetWidth * 0.15)) turn(dx < 0 ? 1 : -1);
    gesture = null;
  });
  book.onpointercancel = () => (gesture = null);
  book.addEventListener(
    'click',
    (e) => {
      if (turning || (ignore && e.detail)) {
        e.preventDefault();
        e.stopPropagation();
      }
      ignore = false;
    },
    true,
  );
  book.onwheel = (e) => {
    if (!turning && max) {
      e.preventDefault();
      pan(offset + e.deltaY / max);
    }
  };
  book.onkeydown = (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) turn(e.key === 'ArrowRight' ? 1 : -1);
    if (max && ['ArrowDown', 'ArrowUp'].includes(e.key))
      pan(offset + ((e.key === 'ArrowDown' ? 1 : -1) * 120) / max);
  };
  $('#scroll').onclick = () => pan(offset > 0.98 ? 0 : offset + 0.5);

  return { show, update, flip };
}
