// 《小布米 Bumi · 具身智能进校园整体方案》一镜到底 H5 渲染与交互逻辑
(() => {
  'use strict';

  const data = window.bumiShowcaseData;
  const root = document.getElementById('main');
  const lightbox = document.getElementById('image-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCap = document.getElementById('lightbox-cap');
  const channel = 'aichat.external-tool.v1';
  const embedded = parent !== window && /^https?:$/.test(location.protocol);
  const onCdn = location.hostname === 'cdn.keepwork.com';

  function postHost(type, detail = {}) {
    if (embedded) parent.postMessage({ channel, type, ...detail }, location.origin);
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  // Fallback for browsers without <dialog closedby="any">
  if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
    lightbox.addEventListener('click', event => {
      if (event.target !== lightbox) return;
      const rect = lightbox.getBoundingClientRect();
      const inside = (
        rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX && event.clientX <= rect.left + rect.width
      );
      if (!inside) lightbox.close();
    });
  }
  document.getElementById('lightbox-close')?.addEventListener('click', () => lightbox.close());

  function openLightbox(src, title, caption, alt) {
    if (!lightbox) return;
    lbImg.src = src;
    lbImg.alt = alt || title;
    lbTitle.textContent = title;
    lbCap.textContent = caption;
    lightbox.showModal();
  }

  let simHandle = null;
  let activeVideoTitle = '尚未播放';

  const probe = document.createElement('video');
  const preferWebM = !probe.canPlayType('video/mp4; codecs="avc1.42E01E"') &&
    probe.canPlayType('video/webm; codecs="vp9"');

  function player(clip) {
    const mp4 = clip.recording
      ? 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/346c67d/' + clip.recording + '.mp4'
      : clip.url;
    const src = preferWebM && clip.recording ? 'assets/' + clip.recording + '.webm' : mp4;
    const id = clip.id === 'remote-walk' ? 'real-bumi-player' : 'video-' + clip.id;
    return `<div class="video-frame">
      <video id="${esc(id)}" controls playsinline preload="none" poster="${esc(clip.poster)}"
             src="${esc(src)}" aria-label="${esc(clip.title)}"></video>
      <p class="load-error" hidden>视频未能加载，<a href="${esc(mp4)}" target="_blank" rel="noopener noreferrer">打开原片</a></p>
    </div>`;
  }

  function videoCards(clips) {
    return `<div class="video-gallery">${clips.map(clip => `
      <article class="video-card">
        ${player(clip)}
        ${clip.label ? `<span class="clip-label">${esc(clip.label)}</span>` : ''}
        <h3>${esc(clip.title)}</h3>
        <p>${esc(clip.desc)}</p>
      </article>`).join('')}</div>`;
  }

  function renderFigure(src, title, caption, alt, opts = {}) {
    const cls = opts.contain ? ' class="contain-art"' : '';
    const loading = opts.eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return `
      <figure class="zoom-figure">
        <img${cls} src="${esc(src)}" width="1280" height="720" ${loading} alt="${esc(alt || title)}">
        <button type="button" class="zoom-btn" data-zoom="${esc(src)}" data-title="${esc(title)}" data-cap="${esc(caption)}">🔍 放大</button>
        <figcaption class="fig-cap">${esc(caption)}</figcaption>
      </figure>
    `;
  }

  function renderShowcase() {
    const targetAttr = embedded ? ' target="_blank" rel="noopener noreferrer"' : '';
    const worldUrl = 'https://keepwork.com/api/raw/official/apps/tools/AIChat/tools/Paracraft/ParacraftTool.html?pid=5316902';

    root.innerHTML = `
      <!-- HERO 首屏：方案总览 -->
      <section class="hero-band" id="hero">
        <div class="wrap">
          <div class="hero-card">
            <div class="hero-copy">
              <span class="eyebrow">Bumi × KeepWork 校园整体方案</span>
              <h1>小布米进课堂，<br>让学生<em>讲给机器人听</em></h1>
              <p class="hero-lead">“太阳和地球相差约 130 万倍，比的是直径还是体积？”在《太阳》这节课上，小布米请学生帮忙改展签。学生翻回课文找证据，再把修改理由讲给它听。</p>
              <div class="btn-row">
                <a class="btn primary" href="#world-5380789">看机器人课堂</a>
                <a class="btn" href="#examples">看三科互动课</a>
                <a class="btn" href="#videos">看课堂实拍</a>
                <a class="btn" href="#sandbox">看沙盒演示</a>
              </div>
            </div>
            ${renderFigure(
              'assets/hero-classroom-synergy.webp',
              '课堂场景示意',
              '课堂示意图 · 教师控制小布米走位，大屏展示问题，学生给出解释。',
              '教师手握遥控器，小布米站在课桌之间，学生面向大屏。', { eager: true }
            )}
          </div>

          <div class="kpi-strip" aria-label="核心选品指标">
            ${data.kpis.map(k => `
              <div class="kpi-card">
                <strong>${esc(k.num)}</strong>
                <b>${esc(k.label)}</b>
                <span>${esc(k.desc)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="band world-band" id="world-5380789" aria-labelledby="world-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">WebParacraft · 世界 5380789</span>
              <h2 id="world-heading">跟小布米走进机器人课堂</h2>
              <p>点「开始学习」，用左右方向键或拖动画面逛教室。中间是 AI 讲堂，左边是 AI 实验室，右边是家庭客厅。</p>
            </div>
            <a class="btn primary" href="${esc(data.classroomWorld.url)}" target="_blank" rel="noopener noreferrer">进入 3D 机器人课堂 ↗</a>
          </div>
          <div class="world-studio">
            <div class="world-choices" role="group" aria-label="选择并播放课堂录屏">
              ${data.classroomWorld.clips.map((clip, i) => `
                <button type="button" data-world-clip="${i}" aria-pressed="${i === 0}" aria-controls="world-screen">
                  <img src="assets/classroom-5380789-${esc(clip.id)}.jpg" width="128" height="72" loading="lazy" alt="">
                  <span><b>${esc(clip.title)}</b><small>▶ ${clip.seconds} 秒</small></span>
                </button>
              `).join('')}
            </div>
            <div id="world-screen">
              ${data.classroomWorld.clips.map((clip, i) => {
                const recording = 'classroom-5380789-' + clip.id;
                return `<article data-world-screen="${i}" ${i ? 'hidden' : ''}>
                  ${player({ id: 'world-' + clip.id, title: '机器人课堂录屏 · ' + clip.title, poster: 'assets/' + recording + '.jpg', recording })}
                  <h3>${esc(clip.question)}</h3>
                  <p>${esc(clip.task)}</p>
                </article>`;
              }).join('')}
            </div>
          </div>
          <p class="world-note">四段静音录屏均为虚拟演示，未连接真机。点击世界左上角的 AI 书本图标，还可以查看价值观、知识、技能和思维四个主题。</p>
        </div>
      </section>

      <section class="band" id="examples" aria-labelledby="examples-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">五年级教师示范课 · 每节 40 分钟</span>
              <h2 id="examples-heading">看一段课件演示，试讲其中一页</h2>
              <p>每段静音录屏都来自下方课件。可以直接跳到互动页，也可以从头放映，或下载 PPT 和 Word 教案。</p>
            </div>
          </div>
          <div class="examples-grid">
            ${data.examples.map(item => {
              const href = 'examples/' + item.id + '.html?v=20261204-v3';
              const recording = 'classroom-' + item.id;
              return `<article class="example-card">
                ${player({ id: item.id, title: item.subject + '课件录屏 · ' + item.title, poster: 'assets/' + recording + '.jpg', recording })}
                <div class="example-body">
                  <div class="example-meta"><span>${esc(item.subject)} · ${esc(item.title)}</span><span>${item.seconds} 秒</span></div>
                  <h3>${esc(item.question)}</h3>
                  <p>${esc(item.task)}</p>
                  <a class="btn primary sm" href="${href}#p${item.page}">试一试第 ${item.page} 页 →</a>
                  <div class="example-links">
                    <a href="${href}#p1">完整放映 · ${item.pages} 页</a>
                    <a href="${href}">教案与下载</a>
                  </div>
                </div>
              </article>`;
            }).join('')}
          </div>
          <div class="teacher-guide">
            <h3>用 AIChat 备课、试讲和复盘</h3>
            <ol>
              <li><b>课前试讲</b>打开《太阳》第 7 页，说“请扮演小布米读一遍错稿，等我找出问题”。试讲可以反复修改台词。</li>
              <li><b>课堂提问</b>正式开课后，用「小布米互动」让它按当前页提一个问题。给学生留出翻书和回答的时间。</li>
              <li><b>课后复盘</b>问“哪些回答说明学生分清了体积和直径？”对照本次课堂记录，把还需要追问的地方写进下一次教案。</li>
            </ol>
          </div>
        </div>
      </section>
      <!-- 01 语数外主科常态化互动（最前面！） -->
      <section class="band tinted" id="core-subjects" aria-labelledby="subjects-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">01 · 语数外主科</span>
              <h2 id="subjects-heading">六个可以带进教室的活动</h2>
              <p>以下插画展示教学构想。教师可以用课桌、纸卡和屏幕演示，也可以在留出足够空间后安排真机走位。</p>
            </div>
          </div>

          <div class="subject-stack">
            ${data.coreSubjects.map(sub => `
              <article class="subject-panel" id="subj-${esc(sub.id)}">
                <div class="subject-top">
                  <div>
                    <span class="pill">${esc(sub.badge)}</span>
                    <h3>${esc(sub.title)}</h3>
                    <p>${esc(sub.summary)}</p>
                  </div>
                  <button type="button" class="btn sm" data-jump-sim="${esc(sub.simMode)}">${esc(sub.simBtn)}</button>
                </div>
                <div class="scene-pair">
                  ${sub.cards.map((card, idx) => `
                    <div class="scene-card">
                      <div class="scene-card-head">
                        <span class="pill ${idx === 1 && sub.id === 'english' ? 'shy' : 'warm'}">${esc(card.tag)}</span>
                        <h4>${esc(card.title)}</h4>
                      </div>
                      ${renderFigure(card.image, card.title, card.caption, card.alt)}
                      <ul class="bullet-list">
                        ${card.bullets.map(([k, v]) => `<li><b>${esc(k)}</b>${esc(v)}</li>`).join('')}
                      </ul>
                    </div>
                  `).join('')}
                </div>
              </article>
            `).join('')}
          </div>

          <div class="rhythm-bar" id="rhythm-details">
            <strong>40 分钟课堂的三次互动示例 · 可按教学进度调整</strong>
            <div class="rhythm-cols">
              ${data.rhythm.map(r => `
                <div class="rhythm-item">
                  <small>${esc(r.time)}</small>
                  <strong>${esc(r.title)}</strong>
                  <span>${esc(r.desc)}</span>
                </div>
              `).join('')}
            </div>
            <details class="cases-drawer">
              <summary>展开查看：人形机器人在校园里的 24 个跨学科通用场景清单 ▾</summary>
              <div class="cases-tags">
                ${data.useCases24.map(item => `<span>${esc(item)}</span>`).join('')}
              </div>
            </details>
          </div>
        </div>
      </section>

      <!-- 02 Three.js 3D 实景教室遥控仿真 -->
      <section class="band deferred-band" id="sim-3d" aria-labelledby="sim-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">02 · 网页互动</span>
              <h2 id="sim-heading">在 3D 教室里排练走位</h2>
              <p>选一门课，点击地面或按屏幕方向键移动小布米。试试切到跟拍视角，再按圆心挥手。这里的遥控器只控制网页里的虚拟角色。</p>
            </div>
          </div>
          <div id="classroom-3d-mount"></div>
          <article class="sandbox-demo" id="sandbox">
            ${player(data.sandbox)}
            <div>
              <span class="eyebrow">桌面端沙盒 · 仿真录屏 · 11 秒</span>
              <h3>${esc(data.sandbox.title)}</h3>
              <p>${esc(data.sandbox.desc)}</p>
              <p><b>在桌面端试一试</b>　用 Keepwork SVIP 账号打开「视图 → 虚拟教室」，将场景切到「沙盒」。还可以在图形化编程里选择「仅虚拟」，用前进、转向和等待积木排练路线。</p>
            </div>
          </article>
        </div>
      </section>

      <section class="band cinema deferred-band" id="videos" aria-labelledby="videos-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">03 · 课堂与真机实拍</span>
              <h2 id="videos-heading">听一段课堂对话，看一次真机走位</h2>
              <p>现场录像展示改稿、选课和走位。<a href="#examples">三科课件录屏</a>和<a href="#sandbox">沙盒仿真</a>可在上方单独观看。</p>
            </div>
          </div>
          ${videoCards(data.classroomVideos)}
          <div class="remote-guide">
            <h3>小米 RC003 在桌面课堂里的用法</h3>
            <p>配对电脑后，先确认桌宠、菜单和真机连接状态。Windows 用 TV 键返回，Mac 可用 TV 或返回键。</p>
            <div class="spec-list">
              <div class="spec-item"><b>课件翻页</b><span>退出菜单和输入框，隐藏桌宠，让前台 PPT 或 WPS 接收方向键。</span></div>
              <div class="spec-item"><b>真机走位</b><span>连接真机、显示桌宠并确认行走步态。上下键前进后退，左右键单按转向、双击侧移。</span></div>
              <div class="spec-item"><b>课堂菜单</b><span>短按菜单键，上下选择，按 OK 确认。可选「讲解这页内容」，连好机器人后还可选「挥手」。</span></div>
              <div class="spec-item"><b>停步与朗读</b><span>真机已连接且桌宠可见时，菜单外按 OK 请求停步。朗读中按一次暂停，再按一次继续并再次请求停步。</span></div>
            </div>
            <p>真机活动请由教师在旁看护，保持场地空旷，发出停步指令后现场确认。沙盒中的障碍物只影响虚拟角色。</p>
          </div>
          <details class="archive">
            <summary>帕拉卡仿真录屏 · 行走与动作回放（2 段）</summary>
            ${videoCards(data.simVideos)}
          </details>
          <details class="archive">
            <summary>厂商真机参考视频 · 行走、挥手等动作（7 段）</summary>
            ${videoCards(data.actionVideos)}
          </details>
        </div>
      </section>

      <!-- 04 小布米具身智能通识课 & NPL 代码编程课（放到最后！） -->
      <section class="band tinted deferred-band" id="ai-courses" aria-labelledby="courses-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">04 · 信息科技课、AI 通识课与社团课</span>
              <h2 id="courses-heading">小布米具身智能通识课（16 节）＆ NPL 代码编程课（12 节）</h2>
              <p>通识课从观察身体结构开始，编程课从读懂第一条指令开始。两套课程均有教师材料和学生学习单。</p>
            </div>
            <a class="btn" href="${esc(worldUrl)}" target="_blank" rel="noopener noreferrer">打开配套仿真世界 5316902 ↗</a>
          </div>

          <div class="curricula-grid">
            ${data.aiCurricula.map(c => {
              const mainHref = onCdn ? c.cdnUrl : c.localUrl;
              const subHref = onCdn ? c.subCdnUrl : c.subLocalUrl;
              return `
                <article class="course-pack" id="pack-${esc(c.id)}">
                  <img class="course-pack-cover" src="${esc(c.cover)}" width="1280" height="720" loading="lazy" alt="${esc(c.title)}">
                  <div class="course-pack-body">
                    <span class="pill">${esc(c.kicker)}</span>
                    <h3>${esc(c.title)}</h3>
                    <div class="course-grade">${esc(c.grade)}</div>
                    <p>${esc(c.desc)}</p>
                    <div class="unit-grid">
                      ${c.units.map(u => `<span>${esc(u)}</span>`).join('')}
                    </div>
                    <div class="btn-row">
                      <a class="btn primary" href="${esc(mainHref)}"${targetAttr}>${esc(c.primaryLabel)}</a>
                      <a class="btn" href="${esc(subHref)}"${targetAttr}>${esc(c.subLabel)}</a>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          <div class="lesson-art-row">
            ${data.curriculumGallery.map(g => renderFigure(g.image, g.title, g.caption, g.title)).join('')}
          </div>
        </div>
      </section>

      <!-- 05 进校配置与落地总结 -->
      <section class="band deferred-band" id="solution" aria-labelledby="solution-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">05 · 进校配置</span>
              <h2 id="solution-heading">从网页试课到真机进班</h2>
              <p>按课堂目标选设备。先用浏览器演练提问，再决定是否需要桌面伴讲、遥控器和真机。</p>
            </div>
          </div>

          <div class="hardware-pair">
            ${renderFigure(data.actionVideos[0].poster, '小布米真机', '小布米双足机器人 · 身高约 94 厘米，课堂可用标尺实测。', '小布米双足人形机器人实物图')}
            ${renderFigure('assets/bumi-stand.webp', '虚拟小布米', '3D 模型 · 机房里可以分组观察关节、尝试配色并记录实验。', '虚拟小布米站姿', { contain: true })}
          </div>
          <div class="delivery-grid">
            ${data.deliveryPillars.map(p => `
              <article class="delivery-card">
                <span>${esc(p.step)}</span>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
              </article>
            `).join('')}
          </div>

          <div class="closing-bar">
            <div>
              <strong>一套方案打通「语数外常态互动 ＋ 16 节具身智能通识 ＋ 12 节代码编程」</strong>
              <span>支持预约实机进校演示、公开课联合教研及区域渠道合作落地</span>
            </div>
            <div class="btn-row">
              <button type="button" class="btn" id="print-showcase-btn">🖨️ 打印 / 导出方案册 PDF</button>
              <a class="btn ghost" href="#hero">回到顶部 ↑</a>
            </div>
          </div>

          <footer class="site-foot">
            <span>小布米（Bumi）× KeepWork AI 课程互动助手 · 具身智能进校园整体介绍页</span>
            <span>2026-12-17 更新 · 桌面端功能以安装版本、账号权限及已连接设备为准</span>
          </footer>
        </div>
      </section>
    `;

    root.removeAttribute('aria-busy');

    // Mount Three.js 3D Classroom Simulator + off-screen background pause/resume
    const mountEl = document.getElementById('classroom-3d-mount');
    const simSection = document.getElementById('sim-3d');
    if (mountEl && window.mountClassroomSimulator) {
      simHandle = window.mountClassroomSimulator(mountEl, 'english');
      if (simSection) {
        if ('contentVisibility' in document.documentElement.style) {
          simSection.addEventListener('contentvisibilityautostatechange', event => {
            if (event.skipped) simHandle?.pause();
            else simHandle?.resume();
          });
        } else if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver(entries => {
            for (const entry of entries) {
              if (entry.isIntersecting) simHandle?.resume();
              else simHandle?.pause();
            }
          }, { rootMargin: '200px' });
          io.observe(simSection);
        }
      }
    }

    for (const video of root.querySelectorAll('video')) {
      const warning = video.nextElementSibling;
      video.addEventListener('error', () => { warning.hidden = false; });
      video.addEventListener('loadeddata', () => { warning.hidden = true; });
    }
    root.querySelectorAll('.archive').forEach(section => {
      section.addEventListener('toggle', () => {
        if (!section.open) section.querySelectorAll('video').forEach(v => v.pause());
      });
    });

    // Highlight active section in sticky topbar on scroll
    if ('IntersectionObserver' in window) {
      const navLinks = [...document.querySelectorAll('.sec-nav a')];
      const secObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
          postHost('tool:course-page', { page: id });
        }
      }, { rootMargin: '-30% 0px -55% 0px' });
      ['hero', 'world-5380789', 'examples', 'core-subjects', 'sim-3d', 'videos', 'ai-courses', 'solution'].forEach(id => {
        const el = document.getElementById(id);
        if (el) secObserver.observe(el);
      });
    }
  }

  root.addEventListener('click', event => {
    const choice = event.target.closest('[data-world-clip]');
    if (choice) {
      const selected = choice.dataset.worldClip;
      root.querySelectorAll('[data-world-clip]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn === choice));
      });
      root.querySelectorAll('[data-world-screen]').forEach(panel => {
        const clip = panel.querySelector('video');
        panel.hidden = panel.dataset.worldScreen !== selected;
        if (panel.hidden) clip.pause();
        else {
          if (clip.readyState) clip.currentTime = 0;
          clip.play().catch(() => {});
        }
      });
      return;
    }

    const zoomBtn = event.target.closest('[data-zoom]');
    if (zoomBtn) {
      const img = zoomBtn.closest('figure')?.querySelector('img');
      openLightbox(zoomBtn.dataset.zoom, zoomBtn.dataset.title, zoomBtn.dataset.cap, img?.alt);
      return;
    }

    const jumpSimBtn = event.target.closest('[data-jump-sim]');
    if (jumpSimBtn) {
      const mode = jumpSimBtn.dataset.jumpSim;
      simHandle?.setMode(mode);
      document.getElementById('sim-3d')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (event.target.closest('#print-showcase-btn')) {
      window.print();
    }
  });

  // Backward-compatible hash anchor mapping (including #english / #chinese / #math)
  function scrollToHash() {
    const raw = location.hash.replace(/^#/, '');
    if (!raw) return;
    const legacyMap = {
      intro: 'hero',
      english: 'subj-english',
      chinese: 'subj-chinese',
      math: 'subj-math',
      toolkit: 'rhythm-details'
    };
    const targetId = legacyMap[raw] || raw;
    const el = document.getElementById(targetId);
    if (el?.matches('video')) {
      const panel = el.closest('[data-world-screen]');
      if (panel) root.querySelector(`[data-world-clip="${panel.dataset.worldScreen}"]`).click();
      const section = el.closest('details');
      if (section) section.open = true;
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
      if (targetId === 'real-bumi-player') {
        el.muted = true;
        el.play().catch(() => {});
      }
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  root.addEventListener('play', event => {
    const player = event.target;
    if (!player.matches('video')) return;
    activeVideoTitle = player.getAttribute('aria-label');
    root.querySelectorAll('video').forEach(other => {
      if (other !== player && !other.paused) other.pause();
    });
  }, true);

  window.addEventListener('hashchange', scrollToHash);

  if (embedded) {
    postHost('tool:ready', { capabilities: ['tool-context'] });
    window.addEventListener('message', event => {
      const msg = event.data;
      if (event.source !== parent || msg?.channel !== channel) return;
      if (msg.type === 'host:always-on-top-support' && msg.supported) {
        postHost('tool:always-on-top', { enabled: true });
      } else if (msg.type === 'host:get-tool-context') {
        const ctx = `小布米进校园方案。WebParacraft 机器人课堂 5380789（摇杆、实时推理、NPL 虚拟编程、配色与组装）、三科示范课与课件录屏、6 个活动示意、网页 3D 教室、桌面沙盒、真机实拍和遥控说明、16 节通识与 12 节 NPL 编程。最近播放：${activeVideoTitle}。`;
        postHost('tool:tool-context', { requestId: msg.requestId, context: ctx });
      }
    });
  }

  renderShowcase();
  if (location.hash) requestAnimationFrame(scrollToHash);
})();
