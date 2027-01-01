import { setPieces } from './scenery.js';
// Local source snapshot of LifeStory's WebGL pop-up reader. No dependency on a running LifeStory app.
import { createEngine } from './engine/yanwu/engine.js';
import { models } from './furniture.js';
import { course, isJa } from './course.js';

function sheet(w, h, color) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return c;
}
function textures() {
  const cover = sheet(1254, 1254, '#105649'),
    letter = sheet(2048, 2048, '#f8ebd0');
  let c = cover.getContext('2d');
  c.strokeStyle = '#deb775';
  c.lineWidth = 5;
  c.strokeRect(190, 116, 865, 830);
  c.textAlign = 'center';
  c.fillStyle = '#ffda94';
  c.font = 'bold 102px Georgia';
  c.fillText(course.draft ? course.title : isJa ? '文法の教室' : 'Office Stories', 620, 430);
  c.font = '42px Georgia';
  c.fillText(
    course.draft ? course.lang : isJa ? 'N2    /    第一回' : 'BUSINESS ENGLISH    /    08',
    620,
    563,
  );
  c = letter.getContext('2d');
  c.fillStyle = '#3e5344';
  c.font = 'bold 40px Georgia';
  course.pages.forEach((p, i) => {
    c.fillText(p.title.toUpperCase(), 28, 42 + i * 56);
    c.fillText(course.draft ? course.lang : isJa ? 'N2   /   01' : 'LESSON  08', 1170, 42 + i * 56);
    c.fillText('—  ' + String(p.no).padStart(2, '0') + '  —', 1810, 42 + i * 56);
  });
  return { paper: sheet(32, 32, '#fff8e9'), grain: sheet(32, 32, '#888888'), cover, letter };
}
function compose(e, p) {
  const stage = { ...e.fresh(0), year: '2026', land: 8, sky: 'none', parts: [], actorIds: [], anchors: {} };
  function add(part, id) {
    const key = e.keyFor(part, stage.parts.length);
    part.hotspot = id;
    stage.parts.push(part);
    if (id) stage.anchors[id] = key;
  }
  for (const [name, x, z, w, h, d, angle, id] of course.draft ? p.stage : setPieces(p, isJa)) {
    if (['Alex', 'Jenna', 'Mark', 'Lee', 'Jessica', '先生', '田中', '佐藤'].includes(name)) {
      const look = {
        name,
        age: '青年',
        gender: ['Jenna', 'Jessica', '佐藤'].includes(name) ? '女' : '男',
        dress: ['Alex', '先生'].includes(name)
          ? '商务蓝西服'
          : ['Jenna', 'Jessica', '佐藤'].includes(name)
            ? '栗色大衣'
            : '浅色通勤西服',
        hair: ['Jenna', 'Jessica', '佐藤'].includes(name) ? '齐耳短发' : '清爽短发',
        glasses: ['Alex', '先生'].includes(name) || name === 'Jessica',
        pose: ['Alex', '先生'].includes(name) ? 'guide' : '',
      };
      add(e.person('+', x, z, angle, h / 2.2, look), id);
    } else {
      const part = typeof name === 'object' ? e.customPart(name, x, z, angle, 1) : models[name] ? e.customPart(models[name], x, z, angle, 1) : e.newPart(name, x, z, angle);
      add({ ...part, w, h, l: d, stand: 0 }, id);
    }
  }
  return stage;
}
function screen([x, y, z], m) {
  const n = (i) => m[i] * x + m[i + 4] * y + m[i + 8] * z + m[i + 12];
  return [(1 + n(0) / n(3)) / 2, (1 - n(1) / n(3)) / 2];
}
export function createStage(canvas, position, fallback) {
  const e = createEngine(),
    renderer = e.createPaperView(canvas);
  const spreads = course.pages.map((p) => compose(e, p));
  e.setArt(textures());
  e.setPages(spreads);
  let index = -1,
    state,
    raf,
    finish,
    offset = 0,
    active = '',
    lost = false;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function target() {
    const s = e.positionAt('P' + index);
    const narrow = canvas.clientWidth < 650;
    const long = course.pages[index].length > 600;
    Object.assign(s, { el: long ? 0.805 : 0.425, yr: 0.052, fy: 1.42, dist: narrow ? 28.6 : 30.6 });
    if (long) {
      s.dz = offset * 2.25;
      s.el += offset * 0.07;
      s.dist -= offset * 1.7;
    }
    if (active) s.detail = 1;
    return s;
  }
  function draw(s, settled = false) {
    if (lost) return;
    try {
      renderer.render(s);
      state = s;
      canvas.dataset.rendered = s.id;
      if (!settled) return;
      for (const [id, key] of Object.entries(spreads[index].anchors)) {
        const b = renderer.bounds(key);
        if (!b) continue;
        const [x, y, z] = b.center;
        const anchor =
          id === 'teacher' ? [x, y + b.extent[1] / 2 + 0.2, z] : [x, 0.14, z + b.extent[2] * 0.5 + 0.13];
        // Offset labels towards the outer margins so they do not cover the next room.
        if (course.pages[index].ranking && id !== 'teacher') {
          anchor[0] += Math.sign(x) * 0.94;
          anchor[2] -= 0.25;
        }
        position(id, ...screen(anchor, renderer.matrix()));
      }
    } catch (err) {
      lost = true;
      fallback(err);
    }
  }
  function animate(from, to, ms, commit) {
    cancelAnimationFrame(raf);
    finish?.();
    return new Promise((resolve) => {
      let start,
        committed = false;
      const change = () => {
        if (!committed) {
          committed = true;
          commit();
        }
      };
      finish = () => {
        finish = null;
        change();
        draw(to, true);
        canvas.classList.remove('turning');
        resolve();
      };
      if (reduced()) {
        finish();
        return;
      }
      canvas.classList.add('turning');
      function tick(time) {
        start ??= time;
        const t = Math.min(1, (time - start) / ms);
        if (t >= 1 || lost) {
          finish();
          return;
        }
        if (t >= 0.5) change();
        draw(e.junction(from, to, t));
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    });
  }
  function load(i, y) {
    index = i;
    offset = y || 0;
    active = '';
    e.setActiveKey(null);
  }
  function open(p, y) {
    if (finish) {
      cancelAnimationFrame(raf);
      finish();
    }
    const first = index < 0;
    load(course.pages.indexOf(p), y);
    if (first) animate(e.positionAt('COVER', 0), target(), 1550, () => {});
    else draw(target(), true);
  }
  function flip(dir, y, commit) {
    if (finish) {
      cancelAnimationFrame(raf);
      finish();
    }
    const old = state;
    load(index + dir, y);
    return animate(old, target(), 1550, commit);
  }
  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    lost = true;
    fallback(Error('WebGL context lost'));
  });
  new ResizeObserver(() => {
    if (index >= 0 && !finish) draw(target(), true);
  }).observe(canvas);
  return {
    open,
    flip,
    pan: (y) => {
      offset = y;
      if (!finish) draw(target(), true);
    },
    select: (id) => {
      if (active === id) return;
      active = id;
      e.setActiveKey(spreads[index].anchors[id] || null);
      if (!finish) draw(target(), true);
    },
    pick: (x, y) => {
      if (finish || lost) return;
      const key = renderer.pick(x, y);
      return key && spreads[index].parts[e.byKey(spreads[index], key)]?.hotspot;
    },
  };
}
