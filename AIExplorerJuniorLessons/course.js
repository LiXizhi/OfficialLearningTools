const main = document.querySelector('main'),
  settings = document.querySelector('#settings');
const mediaPreference = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = mediaPreference.matches,
  muted = false,
  lesson = -1,
  phase = 0,
  states = [],
  teacher = false;
let filmIndex = 0,
  frameIndex = 0,
  playing = false,
  timer = 0,
  frameEnd = 0,
  remaining = 2700,
  audio = null;
const frameTime = 2700,
  pad = (n) => String(n).padStart(2, '0');
const arrow = '<span aria-hidden="true">↗</span>';
function refreshSettings() {
  document.documentElement.classList.toggle('reduce', reduced);
  if (reduced)
    document
      .querySelector('.film-visual')
      ?.getAnimations({ subtree: true })
      .forEach((animation) => animation.finish());
  for (const [id, val, label] of [
    ['soundToggle', muted, '静音'],
    ['motionToggle', reduced, '减弱动态'],
  ]) {
    const btn = document.getElementById(id);
    btn.setAttribute('aria-pressed', String(val));
    btn.textContent = label + ' · ' + (val ? '已开' : '已关');
  }
  if (audio) audio.muted = muted;
}
document.querySelector('#settingsBtn').onclick = (e) => {
  settings.hidden = !settings.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!settings.hidden));
};
document.querySelector('#soundToggle').onclick = () => {
  muted = !muted;
  refreshSettings();
};
document.querySelector('#motionToggle').onclick = () => {
  reduced = !reduced;
  refreshSettings();
};
document.addEventListener('click', (e) => {
  if (!settings.hidden && !e.target.closest('#settings,#settingsBtn')) {
    settings.hidden = true;
    document.querySelector('#settingsBtn').setAttribute('aria-expanded', 'false');
  }
});
mediaPreference.addEventListener('change', (e) => {
  reduced = e.matches;
  refreshSettings();
});
function clearAudio() {
  if (audio) {
    audio.onended = audio.ontimeupdate = null;
    audio.pause();
    audio = null;
  }
  document.querySelector('.sounding')?.classList.remove('sounding');
  document.querySelectorAll('.speaking').forEach((el) => el.classList.remove('speaking'));
  const read = document.querySelector('[data-ui="narrate"]');
  if (read) {
    read.setAttribute('aria-pressed', 'false');
    read.textContent = phase === 0 ? '▷ 听故事' : '▷ 听任务';
  }
}
function playClip(name, after, onTime) {
  clearAudio();
  const clip = (audio = new Audio('assets/' + name + '.wav'));
  clip.muted = muted;
  clip.ontimeupdate = () => onTime?.(clip.currentTime, clip.duration);
  clip.onended = () => {
    if (audio === clip) {
      clearAudio();
      after?.();
    }
  };
  clip.play().catch(() => {
    if (audio === clip) clearAudio();
  });
  return clip;
}
function playCommand(s) {
  playClip(commandClip(s), null, (t, d) => {
    const index = [0.1, 0.45, 0.92, 1.38].filter((start) => start <= t).length - 1;
    const panel = document.querySelector(phase === 1 ? '.film-visual' : '#experiment');
    if (!panel) return;
    panel.classList.add('sounding');
    const bar = Math.floor((t / (d || 2.66)) * 50);
    panel.querySelectorAll('.wave-bar').forEach((node, i) => node.classList.toggle('cursor', i === bar));
    panel
      .querySelectorAll('[data-word]')
      .forEach((el) => el.classList.toggle('speaking', +el.dataset.word === index));
  });
}
function travelMap() {
  const rail = lessons
    .map(
      (l, i) =>
        '<a style="--route:' +
        routes[Math.floor(i / 2)][2] +
        '" href="#lesson-' +
        pad(i + 1) +
        '" aria-label="第' +
        (i + 1) +
        '课 ' +
        l.title +
        '"><b>' +
        pad(i + 1) +
        '</b><span>' +
        l.short +
        '</span></a>'
    )
    .join('');
  const routesHTML = routes
    .map(
      ([name, tag, color], r) =>
        '<section class="route" style="--route:' +
        color +
        '"><div class="route-heading"><span class="route-dot"></span><div><h3>' +
        name +
        '</h3><p>' +
        tag +
        '</p></div></div><div class="lesson-pair">' +
        lessons
          .slice(r * 2, r * 2 + 2)
          .map((l, n) => {
            const i = r * 2 + n;
            return (
              '<a class="station-card" href="#lesson-' +
              pad(i + 1) +
              '"><img loading="lazy" alt="" src="' +
              lessonGraphic(i) +
              '"><div><small>第 ' +
              pad(i + 1) +
              ' 站 · ' +
              l.place.split(' · ')[1] +
              '</small><h4>' +
              l.title +
              '</h4></div>' +
              arrow +
              '</a>'
            );
          })
          .join('') +
        '</div></section>'
    )
    .join('');
  main.innerHTML =
    '<div class="shell"><section class="cover"><div class="cover-copy"><div class="eyeline"><i></i> 小学一、二年级 · 人工智能互动课</div><h1>山城 <em>AI</em><br>探险队<span class="title-star" aria-hidden="true">✦</span></h1><p>跟着小机器人点点，坐上穿楼轻轨，一路找线索、听声音、画出自己的山城。</p><div class="cover-actions"><a class="primary" href="#lesson-01">从第一站出发 <b>→</b></a><button class="text-btn" data-ui="browse">挑一节课 ↓</button></div></div><figure class="cover-art"><img src="assets/map.webp" alt="山城两江、跨江大桥、轻轨和远山的绘本全景"><figcaption><b>渝</b> 重庆 · 山城探险路线</figcaption></figure></section><section id="routes"><div class="section-title"><div><div class="eyeline"><i></i> 课程路线</div><h2>十站探险地图</h2></div><span>5 个主题 <b>／</b> 每站 35 分钟</span></div><nav class="rail" aria-label="十站直达">' +
    rail +
    '</nav><div class="routes">' +
    routesHTML +
    '</div></section></div>';
  document.title = '山城 AI 探险队 · 十站互动课';
}
function lessonShell() {
  const l = lessons[lesson],
    r = routes[Math.floor(lesson / 2)],
    num = pad(lesson + 1);
  document.title = l.title + ' · 山城 AI 探险队';
  main.innerHTML =
    '<div class="shell lesson-shell" style="--route:' +
    r[2] +
    '"><div class="crumb"><a href="#map">← 探险地图</a><span>／</span>' +
    r[0] +
    '</div><div class="lesson-head"><div><div class="eyeline"><i></i> 第 ' +
    num +
    ' 站 · ' +
    l.place +
    '</div><h1>' +
    l.title +
    '</h1></div><button class="teacher" data-ui="teacher" aria-expanded="' +
    teacher +
    '">教师提示 ' +
    (teacher ? '−' : '+') +
    '</button></div><aside id="teacherNotes" ' +
    (teacher ? '' : 'hidden') +
    '><b>课堂引导</b><p>' +
    l.teacher +
    '</p><small>' +
    phases.map(([t, m]) => t + ' ' + m + ' 分钟').join('　·　') +
    '</small></aside><nav class="phase-nav" aria-label="学习环节">' +
    phases
      .map(
        ([p, m], i) =>
          '<button data-phase="' +
          i +
          '" ' +
          (phase === i ? 'aria-current="step"' : '') +
          '><span>' +
          String(i + 1) +
          '</span>' +
          p +
          '</button>'
      )
      .join('') +
    '</nav><section id="activity"></section><div class="lesson-bottom"><button class="text-btn" data-ui="reset">↻ 重新开始本课</button><div><button class="soft" data-ui="prev" ' +
    (!phase ? 'disabled' : '') +
    '>上一步</button> ' +
    (phase < 4
      ? '<button class="primary" data-ui="next">' + phases[phase + 1][0] + ' →</button>'
      : lesson === 9
        ? '<a class="primary" href="#map">回到探险地图 →</a>'
        : '<a class="primary" href="#lesson-' + pad(lesson + 2) + '">前往下一站 →</a>') +
    '</div></div></div>';
  showPhase();
}
function storyPanel(l) {
  return (
    '<article class="story-panel"><figure><img src="' +
    lessonGraphic(lesson) +
    '" alt="' +
    l.place +
    '的故事插画"></figure><div><div class="eyeline"><i></i> 故事开场 · 3 分钟</div><h2>' +
    l.short +
    '</h2><p>' +
    l.story +
    '</p><blockquote>' +
    l.ask +
    '</blockquote></div></article>'
  );
}
function showPhase() {
  const l = lessons[lesson],
    target = document.querySelector('#activity');
  if (phase === 0) target.innerHTML = storyPanel(l);
  else if (phase === 1) filmPanel();
  else if (phase === 2) {
    target.innerHTML =
      '<section class="experiment-card"><div class="eyeline"><i></i> 动手实验 · 预制互动演示</div><h2>' +
      l.task +
      '</h2><div id="experiment"></div></section>';
    renderExperiment();
  } else {
    const pair = phase === 3;
    target.innerHTML =
      '<article class="story-panel closing"><figure><img alt="" src="' +
      lessonGraphic(lesson) +
      '"></figure><div><div class="eyeline"><i></i> ' +
      (pair ? '同伴任务 · 10 分钟' : '分享回顾 · 5 分钟') +
      '</div><h2>' +
      (pair ? '换你们来试！' : '把发现讲给大家') +
      '</h2><p>' +
      (pair ? l.pair : l.share) +
      '</p><blockquote>' +
      (pair ? '自己玩时，可以一人演两个角色。' : l.ask) +
      '</blockquote></div></article>';
  }
  if (phase === 0 || phase === 2) {
    const heading = target.querySelector('h2');
    const read = document.createElement('button');
    read.type = 'button';
    read.dataset.ui = 'narrate';
    read.className = 'listen';
    read.setAttribute('aria-pressed', 'false');
    read.textContent = phase === 0 ? '▷ 听故事' : '▷ 听任务';
    heading.after(read);
  }
}
function renderExperiment() {
  const panel = document.querySelector('#experiment'),
    s = states[lesson],
    lab = labs[lesson](s);
  panel.innerHTML =
    '<div class="lab-layout"><div class="lab-display">' +
    lab.scene +
    '</div><div class="lab-controls">' +
    lab.controls +
    '</div></div><div class="feedback" role="status"><b>点点</b><span>' +
    lab.feedback +
    '</span></div>';
  if (lesson === 7) attachDrawing(panel, s);
}
function filmPanel() {
  const l = lessons[lesson],
    film = l.films[filmIndex],
    [caption, values] = film[1][frameIndex];
  const scene = labs[lesson]({ ...initialLab(lesson), ...values }, true).scene;
  const target = document.querySelector('#activity');
  target.innerHTML =
    '<section class="experiment-card film"><div class="film-head"><div><div class="eyeline"><i></i> 动画观察 · 预制演示</div><h2>' +
    film[0] +
    '</h2></div><div class="clip-tabs">' +
    l.films
      .map(
        (f, i) =>
          '<button data-film="' +
          i +
          '" aria-pressed="' +
          (i === filmIndex) +
          '">' +
          (i + 1) +
          ' · ' +
          f[0] +
          '</button>'
      )
      .join('') +
    '</div></div><div class="film-stage ' +
    (playing ? 'rolling' : 'paused') +
    '"><div class="film-visual" inert>' +
    scene +
    '</div><div class="film-caption"><small>镜头 ' +
    (frameIndex + 1) +
    ' / ' +
    film[1].length +
    '</small><p aria-live="polite">' +
    caption +
    '</p></div></div><div class="film-controls"><button class="action" data-ui="play">' +
    (playing ? 'Ⅱ 暂停' : frameIndex === film[1].length - 1 ? '▷ 再看一次' : '▷ 播放') +
    '</button><button class="soft" data-ui="replay">↻ 重播</button><button class="soft" data-ui="step">下一镜 →</button><span>' +
    film[1].map((_, i) => '<i class="' + (i <= frameIndex ? 'on' : '') + '"></i>').join('') +
    '</span></div></section>';
}
function animateFrame() {
  const stage = document.querySelector('.film-visual');
  if (!stage) return;
  const state = lessons[lesson].films[filmIndex][1][frameIndex][1];
  const previous = lessons[lesson].films[filmIndex][1][Math.max(0, frameIndex - 1)][1];
  const cue = (selector, frames, duration = 1000) => {
    for (const node of stage.querySelectorAll(selector)) {
      if (reduced) continue;
      const motion = node.animate(frames, { duration, easing: 'ease-in-out', fill: 'backwards' });
      if (!playing) motion.pause();
    }
  };
  if (lesson === 0) {
    cue(
      state.heard === 'music' ? 'svg>g:last-of-type' : 'svg>g:first-of-type',
      [{ opacity: 0.35 }, { opacity: 1 }],
      900
    );
  } else if (lesson === 1) {
    if (state.helper === 'bot')
      cue(
        '.vacuum-route',
        [
          { transform: 'translate(-395px,0)' },
          { transform: 'translate(-265px,-7px)' },
          { transform: 'translate(-185px,-78px)' },
          { transform: 'translate(-85px,-26px)' },
          { transform: 'translate(0,0)' },
        ],
        1750
      );
    else if (state.helper === 'detect')
      cue('.vacuum', [{ transform: 'translateX(-135px)' }, { transform: 'translateX(0)' }]);
    else if (state.job === 'lost')
      cue('svg>g:last-of-type', [
        { opacity: 0, translate: '0 10px' },
        { opacity: 1, translate: '0 0' },
      ]);
  } else if (lesson === 2) {
    const ellipse = stage.querySelector('ellipse');
    if (ellipse && !reduced) {
      const start = 12 + (previous.fog ?? 5) * 1.25,
        end = 12 + state.fog * 1.25;
      const motion = ellipse.animate(
        [
          { rx: start + 'px', ry: start * 0.9 + 'px' },
          { rx: end + 'px', ry: end * 0.9 + 'px' },
        ],
        { duration: 1650, fill: 'backwards', easing: 'ease-out' }
      );
      if (!playing) motion.pause();
    }
  } else if (lesson === 4) {
    cue('.away', [{ opacity: 1 }, { opacity: 0.39 }]);
    cue('.match', [{ background: '#f8da93' }, { background: '#e4ecda' }]);
  } else if (lesson === 5) {
    cue('.evidence,.quote-card', [
      { transform: 'perspective(650px) rotateX(-17deg)', opacity: 0.35 },
      { transform: 'perspective(650px) rotateX(0deg)', opacity: 1 },
    ]);
  } else if (lesson === 6 || lesson === 7) {
    cue('svg>g:last-of-type', [
      { opacity: 0, translate: '0 13px' },
      { opacity: 1, translate: '0 0' },
    ]);
  } else if (lesson === 8) {
    cue('.redacted', [{ clipPath: 'inset(0 95% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }]);
  } else if (lesson === 9) {
    cue('.case-evidence', [
      { opacity: 0.2, translate: '0 -12px' },
      { opacity: 1, translate: '0 0' },
    ]);
  }
  if (lesson === 3 && playing) playFilmSound();
}
function playFilmSound() {
  playCommand(lessons[3].films[filmIndex][1][frameIndex][1]);
}
function stopFilm() {
  clearTimeout(timer);
  timer = 0;
  playing = false;
}
function resetFilm() {
  stopFilm();
  frameIndex = 0;
  remaining = frameTime;
}
function scheduleFilm() {
  frameEnd = performance.now() + remaining;
  timer = setTimeout(() => {
    if (!playing) return;
    const last = lessons[lesson].films[filmIndex][1].length - 1;
    if (frameIndex === last) {
      stopFilm();
      remaining = frameTime;
      filmPanel();
      return;
    }
    frameIndex++;
    remaining = frameTime;
    filmPanel();
    animateFrame();
    scheduleFilm();
  }, remaining);
}
function playFilm(restart = false) {
  const last = lessons[lesson].films[filmIndex][1].length - 1;
  if (restart || (!playing && frameIndex === last && remaining === frameTime)) {
    clearAudio();
    resetFilm();
    filmPanel();
  }
  if (playing) {
    remaining = Math.max(1, frameEnd - performance.now());
    stopFilm();
    audio?.pause();
  } else {
    playing = true;
    if (remaining === frameTime) animateFrame();
    else if (audio) audio.play().catch(() => {});
    scheduleFilm();
  }
  const stage = document.querySelector('.film-stage');
  stage.className = 'film-stage ' + (playing ? 'rolling' : 'paused');
  for (const anim of stage.getAnimations({ subtree: true })) {
    if (playing && anim.playState === 'paused') anim.play();
    if (!playing && anim.playState === 'running') anim.pause();
  }
  document.querySelector('[data-ui="play"]').textContent = playing ? 'Ⅱ 暂停' : '▷ 播放';
}
function gotoPhase(n) {
  clearAudio();
  resetFilm();
  filmIndex = 0;
  phase = Math.max(0, Math.min(4, n));
  lessonShell();
  document.querySelector('[data-phase="' + phase + '"]').focus({ preventScroll: true });
}
main.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.hasAttribute('data-phase')) {
    gotoPhase(+btn.dataset.phase);
    return;
  }
  if (btn.hasAttribute('data-film')) {
    clearAudio();
    resetFilm();
    filmIndex = +btn.dataset.film;
    filmPanel();
    return;
  }
  if (btn.hasAttribute('data-act')) {
    const a = btn.dataset.act;
    clearAudio();
    applyAction(lesson, states[lesson], a);
    renderExperiment();
    const focus = document.querySelector('#experiment [data-act="' + a + '"]');
    focus?.focus({ preventScroll: true });
    return;
  }
  switch (btn.dataset.ui) {
    case 'narrate':
      if (btn.getAttribute('aria-pressed') === 'true') {
        clearAudio();
        break;
      }
      playClip((phase === 0 ? 'story-' : 'task-') + pad(lesson + 1));
      btn.setAttribute('aria-pressed', 'true');
      btn.textContent = '■ 停止朗读';
      break;
    case 'browse':
      document.querySelector('#routes').scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
      break;
    case 'teacher':
      teacher = !teacher;
      btn.setAttribute('aria-expanded', String(teacher));
      btn.textContent = '教师提示 ' + (teacher ? '−' : '+');
      document.querySelector('#teacherNotes').hidden = !teacher;
      break;
    case 'prev':
      gotoPhase(phase - 1);
      break;
    case 'next':
      gotoPhase(phase + 1);
      break;
    case 'reset':
      states[lesson] = initialLab(lesson);
      gotoPhase(0);
      break;
    case 'play':
      playFilm();
      break;
    case 'replay':
      playFilm(true);
      break;
    case 'step':
      clearAudio();
      stopFilm();
      frameIndex = (frameIndex + 1) % lessons[lesson].films[filmIndex][1].length;
      remaining = frameTime;
      filmPanel();
      break;
  }
});
main.addEventListener('input', (e) => {
  if (!e.target.matches('[data-fog]')) return;
  const s = states[2];
  s.fog = +e.target.value;
  const panel = document.querySelector('#experiment'),
    out = mystery(s);
  panel.querySelector('.lab-display').innerHTML = out.scene;
  panel.querySelector('.feedback span').textContent = out.feedback;
});
function navigate() {
  clearAudio();
  resetFilm();
  filmIndex = phase = 0;
  teacher = false;
  const m = /^#lesson-(0[1-9]|10)$/.exec(location.hash);
  lesson = m ? Number(m[1]) - 1 : -1;
  if (lesson < 0) travelMap();
  else {
    states[lesson] ??= initialLab(lesson);
    lessonShell();
  }
  window.scrollTo(0, 0);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearAudio();
    if (playing) playFilm();
  }
});
addEventListener('hashchange', navigate);
refreshSettings();
navigate();
