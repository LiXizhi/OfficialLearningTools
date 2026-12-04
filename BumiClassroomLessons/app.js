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
  let activeRealIdx = 0;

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
    const firstReal = data.realVideos[0];
    const autoplayDemo = location.hash === '#real-bumi-player' && firstReal.id === 'remote-walk';
    const targetAttr = embedded ? ' target="_blank" rel="noopener noreferrer"' : '';
    const worldUrl = 'https://keepwork.com/api/raw/official/apps/tools/AIChat/tools/Paracraft/ParacraftTool.html?pid=5316902';

    root.innerHTML = `
      <!-- HERO 首屏：方案总览 -->
      <section class="hero-band" id="hero">
        <div class="wrap">
          <div class="hero-card">
            <div class="hero-copy">
              <span class="eyebrow">Bumi × KeepWork 校园整体方案</span>
              <h1>不做锁在柜子里的“长腿音箱”，<br>做走进日常课的<em>同龄机器学伴</em>。</h1>
              <p class="hero-lead">为什么很多学校买了机器人却只在开放日演一次？小布米方案用<strong>「老师手握小米遥控器 ↑↓←→ 隐式走位 ＋ 大屏 PPT 赋能 AI 课程互动助手 ＋ 角色面具做学生的学生」</strong>，让一台 94cm 双足人形机器人既能每天进<strong>语、数、外主科</strong>破冰互动，又能带动机房全班同步上<strong>具身智能通识课与代码编程课</strong>。</p>
              <div class="hero-pills">
                <span class="pill">📚 语数外主科高频使用</span>
                <span class="pill shy">💜 治愈内向（SHY）学生开口</span>
                <span class="pill warm">🤖 真机 ＋ 全班 3D 数字孪生</span>
              </div>
              <div class="btn-row">
                <a class="btn primary" href="#examples">进入三科教师示范课</a>
                <a class="btn" href="#core-subjects">先看语数外主科怎么用 ↓</a>
                <a class="btn" href="#sim-3d">体验 3D 实景教室遥控</a>
                <a class="btn" href="#videos">看真机与仿真视频</a>
              </div>
            </div>
            ${renderFigure(
              'assets/hero-classroom-synergy.webp',
              '全景课堂三端联动：大屏 AI 课程互动助手 ＋ 老师小米方向键遥控 ＋ 94cm 小布米过道平视互动',
              '三端极简分工：大屏 PPT 定情境与 AI 规则 · 老师单手按方向键稳控走位 · 小布米走入课桌当迷糊小学弟',
              '全景课堂插画：前方大屏运行 AI 课程互动助手情境地图，老师在侧边手持黑色小米蓝牙遥控器按方向键，94cm 白色双足机器人小布米走在课桌过道与小学生平视互动。',
              { eager: true }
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

      <section class="band" id="examples" aria-labelledby="examples-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">00 · 五年级上册语数外 40 分钟教师示范课（开箱即用）</span>
              <h2 id="examples-heading">三节完整进班示范课：配齐 H5 交互动画、走位排练沙盘与详案</h2>
              <p>每节课不仅提供可下载的 Word 详案、PPTX 课件与 AIChat 标准教案，更内置大屏交互式科学/3D/语篇动画与小布米小米遥控器走位排练台。</p>
            </div>
          </div>
          <div class="examples-grid">
            <article class="example-card">
              <img src="assets/chinese-verb-debug.webp" width="1280" height="720" loading="lazy" alt="小学语文课堂小布米进班互动示意">
              <div class="example-body">
                <div class="btn-row">
                  <span class="pill">统编语文 · 五上第15课</span>
                  <span class="pill warm">🤖 编辑审稿 ＋ 94cm实测</span>
                </div>
                <h3>语文 · 《太阳》（13 页互动课件）</h3>
                <p>内置 1.5 亿千米星际旅程竞速、130 万地球体积参照、5500℃ 钢铁汽化熔炉、水循环因果链动画；小布米扮“科学展小编辑”亮错稿请学生纠错，并站到标尺旁由学生实测 94cm 身高写第一人称展签当场读回。</p>
                <div class="btn-row">
                  <a class="btn primary sm" href="examples/chinese.html?v=20261204-v3#p1">▶ 课堂互动放映</a>
                  <a class="btn sm" href="examples/chinese.html?v=20261204-v3">📋 备课详案与下载</a>
                </div>
              </div>
            </article>
            <article class="example-card">
              <img src="assets/math-feynman-numberline.webp" width="1280" height="720" loading="lazy" alt="小学数学课堂小布米空间观察与讲题示意">
              <div class="example-body">
                <div class="btn-row">
                  <span class="pill">人教数学 · 五上第一单元</span>
                  <span class="pill warm">🤖 换位观察 ＋ 双胞胎破案</span>
                </div>
                <h3>数学 · 《观察简单组合体》（12 页互动课件）</h3>
                <p>内置可拖拽 3D 正交平滑旋转积木台、遮挡半透明 X-Ray 透视、双色 2×2 左视图预测板与 A/B 双模型同步取证器；小布米先驻停正面待学生预测再绕至左脚印实证，根治左视图左右颠倒顽疾。</p>
                <div class="btn-row">
                  <a class="btn primary sm" href="examples/math.html?v=20261204-v3#p1">▶ 课堂互动放映</a>
                  <a class="btn sm" href="examples/math.html?v=20261204-v3">📋 备课详案与下载</a>
                </div>
              </div>
            </article>
            <article class="example-card">
              <img src="assets/english-shy-alien.webp" width="1280" height="720" loading="lazy" alt="小学英语课堂小布米平视治愈害羞学生开口">
              <div class="example-body">
                <div class="btn-row">
                  <span class="pill">人教 PEP · 五上 Unit 2</span>
                  <span class="pill shy">💜 SHY破冰 ＋ 双暗卡翻牌</span>
                </div>
                <h3>英语 · 《My feelings》（13 页互动课件）</h3>
                <p>内置微表情雷达、Let’s talk 静音配音跟读剧场、抱书帮倒忙反例动画；94cm 小布米扮新交换生走到紫衣 SHY 学生桌旁启动“指卡→合问→单问”三级破冰，再用两张同开场白的海报暗卡练活真实交际。</p>
                <div class="btn-row">
                  <a class="btn primary sm" href="examples/english.html?v=20261204-v3#p1">▶ 课堂互动放映</a>
                  <a class="btn sm" href="examples/english.html?v=20261204-v3">📋 备课详案与下载</a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
      <!-- 01 语数外主科常态化互动（最前面！） -->
      <section class="band tinted" id="core-subjects" aria-labelledby="subjects-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">01 · 语数外主科常态化进班（核心差异化卖点）</span>
              <h2 id="subjects-heading">主科老师每天都能用：6 大实景切入点，让课堂活起来</h2>
              <p>借用费曼学习法（以教促学），给小布米戴上低成本卡纸角色面具扮演“有点迷糊的小学弟”，让学生抢着纠错、开口指路、给机器人讲题。</p>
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
            <strong>⏱️ 任课老师零负担：40 分钟主科“黄金三节点”出场法（全课仅动用 16 分钟，不抢教学进度）</strong>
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
              <span class="eyebrow">02 · 交互式 3D 实景教室仿真</span>
              <h2 id="sim-heading">动手试一试：按右下角小米遥控器，把小布米开到学生课桌旁</h2>
              <p>可切换「英语 / 语文 / 数学」三种课堂装扮与大屏画面；点击紫色地面光圈或按方向键走到紫衣害羞同学桌旁，观察她抬头举起黄色铅笔的变化。</p>
            </div>
          </div>
          <div id="classroom-3d-mount"></div>
        </div>
      </section>

      <!-- 03 物理真机实拍视频 & 3D 数字孪生视频 -->
      <section class="band cinema deferred-band" id="videos" aria-labelledby="videos-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">03 · 物理真机实拍 × 3D 数字孪生视频实证</span>
              <h2 id="videos-heading">真机有排面、仿真能普及：软硬一体的真实画面</h2>
              <p>左边看小布米双足真机实测动作，右边看 3D 引擎数字孪生课堂——真正打通“1 台真机进校展演巡班 ＋ 机房 50 台电脑同步实训”。</p>
            </div>
          </div>

          <div class="real-theater">
            <div class="video-pills" role="group" aria-label="切换小布米物理真机实拍视频">
              ${data.realVideos.map((v, i) => `
                <button type="button" data-real-video="${i}" aria-pressed="${i === 0}">${esc(v.label)}</button>
              `).join('')}
            </div>
            <div class="real-stage">
              <div class="video-frame">
                <video id="real-bumi-player" controls playsinline ${autoplayDemo ? 'autoplay muted' : ''} preload="metadata"
                       poster="${esc(firstReal.poster)}" src="${esc(firstReal.url)}"
                       aria-label="${esc(firstReal.title)}"></video>
              </div>
              <div class="real-meta">
                <span class="pill lime">小布米 Bumi · 物理真机实拍</span>
                <h3 id="real-video-title">${esc(firstReal.title)}</h3>
                <p id="real-video-desc">${esc(firstReal.desc)}</p>
                <div class="spec-list">
                  <div class="spec-item"><b>≈ 94 cm / 12 kg</b><span>同龄身高，单人轻松搬运进班</span></div>
                  <div class="spec-item"><b>21+ 自由度双足</b><span>非轮式底盘，拟人步态与舞蹈</span></div>
                  <div class="spec-item"><b>小米遥控器</b><span>按方向键控制小布米走位</span></div>
                  <div class="spec-item"><b>高性价比普及定位</b><span>告别动辄数十万的锁柜展品</span></div>
                </div>
              </div>
            </div>
          </div>

          <div class="hw-strip">
            ${data.hardwareCards.map((hw, idx) => renderFigure(
              hw.image, hw.title, hw.caption, hw.title, { contain: idx === 2 }
            )).join('')}
          </div>

          <div class="sim-video-grid">
            ${data.simVideos.map(sv => `
              <article class="sim-video-card">
                <div><span class="pill lime">${esc(sv.badge)}</span></div>
                <div class="video-frame">
                  <video controls playsinline preload="metadata" poster="${esc(sv.poster)}" src="${esc(sv.url)}" aria-label="${esc(sv.title)}"></video>
                </div>
                <h3>${esc(sv.title)}</h3>
                <p>${esc(sv.desc)}</p>
              </article>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 04 小布米具身智能通识课 & NPL 代码编程课（放到最后！） -->
      <section class="band tinted deferred-band" id="ai-courses" aria-labelledby="courses-heading">
        <div class="wrap">
          <div class="sec-head">
            <div>
              <span class="eyebrow">04 · 体系化标准课程底座（信息科技课 / AI 通识课 / 社团课）</span>
              <h2 id="courses-heading">小布米具身智能通识课（16 节）＆ NPL 代码编程课（12 节）</h2>
              <p>除语数外日常互动外，随方案完整配套 28 节体系化课程——每节课均含教师大屏课件、浏览器 3D 虚拟小布米世界与学生探究学习单，老师拿来就能开课。</p>
            </div>
            <a class="btn" href="${esc(worldUrl)}" target="_blank" rel="noopener noreferrer">🌐 在线打开 3D 小布米仿真世界 ↗</a>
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
              <span class="eyebrow">05 · 轻量化快速进校方案</span>
              <h2 id="solution-heading">无需机房改造、无需本地服务器：一校一案即插即用</h2>
              <p>用最易立项的轻量化软硬一体组合，同时满足校长关心的“日常主科教研亮点、全校人工智能普及课、示范校公开课与赛事展演”三大刚需。</p>
            </div>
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
            <span>涵盖：语数外主科课堂 · 3D 实景教室仿真 · 真机与数字孪生视频 · 16 节通识课 ＋ 12 节编程课</span>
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

    // Mutual video pause so two videos never play audio simultaneously
    const allVideos = [...root.querySelectorAll('video')];
    allVideos.forEach(v => {
      v.addEventListener('play', () => {
        allVideos.forEach(other => {
          if (other !== v && !other.paused) other.pause();
        });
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
      ['core-subjects', 'sim-3d', 'videos', 'ai-courses', 'solution'].forEach(id => {
        const el = document.getElementById(id);
        if (el) secObserver.observe(el);
      });
    }
  }

  root.addEventListener('click', event => {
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

    const realBtn = event.target.closest('[data-real-video]');
    if (realBtn) {
      const idx = Number(realBtn.dataset.realVideo);
      const item = data.realVideos[idx];
      if (!item) return;
      activeRealIdx = idx;
      root.querySelectorAll('[data-real-video]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
      const player = document.getElementById('real-bumi-player');
      const titleEl = document.getElementById('real-video-title');
      const descEl = document.getElementById('real-video-desc');
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
      if (player) {
        if (player.autoplay && item.id !== 'remote-walk') {
          player.autoplay = false;
          player.defaultMuted = false;
          player.muted = false;
        }
        player.poster = item.poster;
        player.src = item.url;
        player.setAttribute('aria-label', item.title);
        player.play().catch(() => {});
      }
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
    if (el && targetId === 'real-bumi-player') {
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
      if (data.realVideos[activeRealIdx]?.id === 'remote-walk') {
        el.muted = true;
        el.play().catch(() => {}); // Native controls remain available if autoplay is restricted.
      }
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  window.addEventListener('hashchange', scrollToHash);

  if (embedded) {
    postHost('tool:ready', { capabilities: ['tool-context'] });
    window.addEventListener('message', event => {
      const msg = event.data;
      if (event.source !== parent || msg?.channel !== channel) return;
      if (msg.type === 'host:always-on-top-support' && msg.supported) {
        postHost('tool:always-on-top', { enabled: true });
      } else if (msg.type === 'host:get-tool-context') {
        const clip = data.realVideos[activeRealIdx];
        const ctx = `当前查看：《小布米 Bumi 具身智能进校园整体方案 H5》（面向校长与渠道代理商）\n包含：01 语数外主科常态化互动（6幅实景拆解）· 02 Three.js 3D 实景教室仿真 · 03 物理真机视频（当前：${clip?.title}）与 3D 数字孪生视频 · 04 16节具身智能通识课 + 12节 NPL 代码编程课。`;
        postHost('tool:tool-context', { requestId: msg.requestId, context: ctx });
      }
    });
  }

  renderShowcase();
  if (location.hash) requestAnimationFrame(scrollToHash);
})();
