// Shared controller for Teacher Preparation Workbench (#overview) & Smartboard Interactive Stage (#p1..#pN).
(() => {
  'use strict';

  const lesson = window.course || course;
  const id = lesson.id;
  const main = document.querySelector('#lesson');
  const { pages, highlights } = lesson;
  const channel = 'aichat.external-tool.v1';
  const embedded = parent !== window && /^https?:$/.test(location.protocol);
  const lessonPlanUrl = /^https?:$/i.test(location.protocol)
    ? new URL(id + '-design.md', location.href).href
    : '';
  let canComposeSend = false;

  function sendHost(type, fields = {}) {
    if (!embedded) return;
    try {
      parent.postMessage({ channel, type, ...fields }, '*');
    } catch { /* sandbox fallback */ }
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  let current = 0;
  const speechAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function speakText(text, onDone) {
    if (!text) return;
    if (!speechAvailable) {
      if (onDone) onDone();
      return;
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = /[\u3400-\u9fff]/.test(text) ? 'zh-CN' : 'en-US';
      u.rate = u.lang === 'en-US' ? 0.9 : 0.95;
      u.onend = () => onDone?.();
      u.onerror = () => onDone?.();
      speechSynthesis.speak(u);
    } catch {
      onDone?.();
    }
  }

  const hashFor = n => '#p' + n;

  // Explicit student-only mode. Do not mount the teacher workbench or its bridge.
  if (embedded && location.hash === '#p1' && new URLSearchParams(location.search).get('guided') === 'projection') {
    const script = document.createElement('script');
    script.src = 'projection.js';
    script.onload = () => window.startClassroomProjection(lesson, main, channel, speakText);
    document.head.append(script);
    return;
  }

  function renderTopbar() {
    const existing = document.querySelector('.topbar');
    const subjects = [
      ['chinese', '语文 · 太阳'],
      ['math', '数学 · 观察简单组合体'],
      ['english', '英语 · My feelings']
    ];
    const html = `
      <div class="topbar-inner">
        <div class="top-left">
          <a class="back-link" href="../index.html#examples">‹ 进校方案与三科总览</a>
          <nav class="subj-switcher" aria-label="切换语数外示范课">
            ${subjects.map(([sid, label]) => `
              <a href="${sid}.html" ${sid === id ? 'aria-current="page"' : ''}>${esc(label)}</a>
            `).join('')}
          </nav>
        </div>
        <div class="top-right">
          <a class="mode-pill ${current === 0 ? 'active' : ''}" href="#overview">📋 教师备课与详案</a>
          <a class="mode-pill ${current > 0 ? 'active' : ''}" href="${hashFor(current || 1)}">🖥️ 课堂互动放映</a>
          <button type="button" class="mode-pill" id="fullscreen-btn" title="切换大屏全屏 (快捷键 F)">⛶ 全屏</button>
        </div>
      </div>
    `;
    if (existing) {
      existing.innerHTML = html;
    }
  }

  function renderStaticGrids(p) {
    if (!p.visuals?.length) return '';
    return `
      <div class="diagrams">
        ${p.visuals.map(([label, ...rows]) => `
          <figure>
            <figcaption>${esc(label)}</figcaption>
            <div class="grid" role="img" aria-label="${esc(label)}" style="grid-template-columns:repeat(${rows[0].length},auto)">
              ${[...rows.join('')].map(c => `<i class="${c === '1' ? 'filled' : ''}"></i>`).join('')}
            </div>
          </figure>
        `).join('')}
      </div>
    `;
  }

  function renderOverview() {
    const phases = coursePhases(pages);
    const demoCount = pages.filter(p => p.demo).length;
    const robotPages = pages.map((p, idx) => p.robot ? `P${idx + 1}` : null).filter(Boolean).join(' · ');

    const timelineHtml = phases.map(sec => {
      const slice = pages.slice(sec.start - 1, sec.end);
      const hasRobot = slice.some(p => p.robot);
      return `
        <a class="tl-seg ${hasRobot ? 'has-robot' : ''}" href="${hashFor(sec.start)}">
          <small>⏱ ${esc(sec.from)}–${esc(sec.to)} 分钟 · P${sec.start}${sec.end > sec.start ? '–' + sec.end : ''}</small>
          <strong>${esc(sec.title)}</strong>
          <em>${hasRobot ? '🤖 小布米进组互动' : '✨ H5 动画与探究'}</em>
        </a>
      `;
    }).join('');

    const highlightCards = highlights.map((h, i) => {
      const p = pages[h.start - 1];
      return `
        <article class="card spot-card">
          <div class="btn-row">
            <span class="pill robot">🤖 高光互动 ${i + 1} · P${h.start}（${esc(p.time)} 分钟）</span>
            <span class="pill">${esc(p.robot || '小布米学伴')}</span>
          </div>
          <h3>${esc(h.title)}</h3>
          <div class="spot-quote">小布米开场：“${esc(p.robotLine || p.body)}”</div>
          <p><b>教学达成证据：</b>${esc(h.evidence)}</p>
          ${p.dialogues?.length ? `
            <div class="script-branches">
              ${p.dialogues.map(([bTitle, bText], idx) => `
                <div class="branch-card ${idx === 2 ? 'shy-branch' : ''}">
                  <b>${esc(bTitle)}</b>
                  <span>${esc(bText)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          <div class="btn-row" style="margin-top:12px">
            <a class="btn warm sm" href="${hashFor(h.start)}">进入 P${h.start} 互动排练 ›</a>
          </div>
        </article>
      `;
    }).join('');

    const planGroups = phases.map(sec => {
      const stepItems = pages.slice(sec.start - 1, sec.end).map((p, idx) => {
        const n = sec.start + idx;
        return `
          <details class="step-item" ${p.robot ? 'open' : ''}>
            <summary>
              <span>
                <strong>P${n} · ${esc(p.title)}</strong>
                <small style="color:var(--muted);margin-left:8px">（${esc(p.time)} 分钟）</small>
                ${p.demo ? '<span class="pill demo" style="margin-left:6px">✨ H5交互演示</span>' : ''}
                ${p.robot ? `<span class="pill robot" style="margin-left:6px">🤖 小布米：${esc(p.robot)}</span>` : ''}
              </span>
              <a class="btn sm" href="${hashFor(n)}">放映 P${n} ›</a>
            </summary>
            <div class="step-body">
              <div class="step-cell"><b>🖥️ 大屏核心材料</b>${esc(p.body)}</div>
              <div class="step-cell"><b>🧒 学生课堂任务</b>${esc(p.task)}</div>
              ${p.demoSummary ? `<div class="step-cell full"><b>✨ H5 演示与动画操作</b>${esc(p.demoSummary)}</div>` : ''}
              <div class="step-cell"><b>👩‍🏫 教师提问、预设与追问</b>${esc(p.teacher)}</div>
              <div class="step-cell"><b>✅ 完成标志与衔接过渡</b>${esc(p.advance)}</div>
              ${p.misconception ? `<div class="step-cell full"><b>⚠️ 典型迷思与纠偏支架</b>${esc(p.misconception)}</div>` : ''}
              <div class="step-cell ${p.robot ? 'robot-cell' : ''} full">
                <b>${p.robot ? `🤖 小布米（${esc(p.robot)}）与 AI 课程互动助手协同` : '🤖 AI 课程互动助手按需协同'}</b>
                ${p.walkCue ? `<div><b>走位与停靠：</b>${esc(p.walkCue)}</div>` : ''}
                <div>${esc(aiTeachingCue(p))}</div>
              </div>
            </div>
          </details>
        `;
      }).join('');

      return `
        <article class="phase-group">
          <div class="phase-head">
            <h3><span class="pill">${esc(sec.from)}–${esc(sec.to)} 分钟</span>　${esc(sec.title)}（P${sec.start}${sec.end > sec.start ? '–P' + sec.end : ''}）</h3>
          </div>
          ${stepItems}
        </article>
      `;
    }).join('');

    const shotCards = highlights.map((h, idx) => `
      <article class="card">
        <span class="pill">公开课说课分镜 ${idx + 1} · 对应 P${h.start}</span>
        <h3><a href="${hashFor(h.start)}">${esc(h.title)}</a></h3>
        <p>${esc(h.evidence)}</p>
        <ol>${h.shots.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      </article>
    `).join('');

    return `
      <section class="ov-hero">
        <div>
          <div class="btn-row">
            <span class="pill">${esc(lesson.book)}</span>
            <span class="pill robot">🤖 小布米赋能主科示范课 · 40 分钟</span>
          </div>
          <h1>${esc(lesson.subject)} · 《${esc(lesson.title)}》</h1>
          <p class="ov-lead">${esc(lesson.goal)}</p>
          <div class="btn-row no-print">
            <a class="btn primary" href="#p1">▶ 开始课堂大屏互动放映（共 ${pages.length} 页）</a>
            ${embedded && canComposeSend ? `<button type="button" class="btn warm" id="activate-ai-overview-btn">🧠 在当前对话激活本课教案</button>` : ''}
            <a class="btn warm" href="${hashFor(highlights[0].start)}">🤖 排练高光互动 1（P${highlights[0].start}）</a>
            <a class="btn" href="${id}-design.docx" download>📄 教学设计 · Word</a>
            <a class="btn" href="${id}.pptx" download>📊 学生课件 · PPTX</a>
            <a class="btn" href="${id}-design.md" download>🧠 AI 标准教案 · Markdown</a>
            <button type="button" class="btn" id="print-plan-btn">🖨️ 打印详案/任务单</button>
          </div>
        </div>
        <div class="ov-kpis">
          <div class="ov-kpi"><strong>${pages.length} 页大屏课件</strong><span>含 ${demoCount} 页交互式动画/实验台</span></div>
          <div class="ov-kpi"><strong>黄金出场 ${robotPages}</strong><span>全课仅占约 8 分钟，不抢主科进度</span></div>
          <div class="ov-kpi"><strong>94cm 平视学伴</strong><span>费曼学习法：学生给小布米纠错讲题</span></div>
          <div class="ov-kpi"><strong>SHY 破冰阶梯</strong><span>指卡 → 同桌合说 → 桌边零压力开口</span></div>
        </div>
      </section>

      <nav class="ov-anchors" aria-label="备课章节快速定位">
        <a href="#timeline">⏱ 40分钟节奏轴</a>
        <a href="#highlights">🤖 两次机器人高光剧本</a>
        <a href="#synergy">🛠 教材学情与三端准备</a>
        <a href="#prep">📖 逐页详案（P1–P${pages.length}）</a>
        <a href="#assessment">🧑‍🏫 板书与评价量规</a>
        <a href="#worksheet">📝 学生随堂任务单</a>
        <a href="#film">🎬 说课分镜</a>
        <a href="#coach">✨ AIChat 一键备课</a>
        <a href="#sources">📚 课标依据</a>
      </nav>

      <section class="ov-sec" id="timeline">
        <div class="ov-sec-head">
          <h2>⏱ 40 分钟课堂黄金节奏轴（点击任意阶段直接进入对应互动页）</h2>
        </div>
        <div class="timeline-strip">${timelineHtml}</div>
      </section>

      <section class="ov-sec" id="highlights">
        <div class="ov-sec-head">
          <h2>🤖 两次小布米进班高光互动与师生机三分支剧本</h2>
        </div>
        <div class="grid-2">${highlightCards}</div>
      </section>

      <section class="ov-sec" id="synergy">
        <div class="ov-sec-head">
          <h2>🛠 教材学情诊断、学习目标与课前 3 分钟准备清单</h2>
        </div>
        <div class="grid-2">
          <article class="card">
            <span class="pill">学情与目标</span>
            <h3>这节课解决什么真问题？</h3>
            <p><b>单元定位：</b>${esc(lesson.context)}</p>
            <p><b>学生起点与常见迷思：</b>${esc(lesson.prior)}</p>
            <ol>${lesson.objectives.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
            <p><b>重难点突破：</b>${esc(lesson.focus)}</p>
          </article>
          <article class="card">
            <span class="pill robot">三端协同与 SHY 支持</span>
            <h3>任课老师零负担进班清单</h3>
            <p><b>教具与场地：</b>${esc(lesson.prep)}</p>
            <p><b>小布米角色排练：</b>${esc(lesson.rehearsal)}</p>
            <p><b>分层与 SHY 害羞学生支持：</b>${esc(lesson.support)}</p>
            ${lesson.remoteCues ? `<p><b>遥控器与主聊天标准口令：</b>${lesson.remoteCues.map(esc).join(' ｜ ')}</p>` : ''}
          </article>
        </div>
      </section>

      <section class="ov-sec" id="prep">
        <div class="ov-sec-head">
          <h2>📖 40 分钟逐页教学设计与 H5 演示操作讲稿</h2>
          <div class="btn-row no-print">
            <button type="button" class="btn sm" id="expand-all-btn">展开全部页码详案</button>
            <button type="button" class="btn sm" id="collapse-all-btn">收起非机器人页</button>
          </div>
        </div>
        ${planGroups}
      </section>

      <section class="ov-sec" id="assessment">
        <div class="ov-sec-head">
          <h2>🧑‍🏫 结构化黑板板书 ＆ 形成性评价量规</h2>
        </div>
        <div class="grid-2">
          <div class="chalkboard">
            <h3>${esc(lesson.board[0])}</h3>
            ${lesson.board.slice(1).map(line => `<p>• ${esc(line)}</p>`).join('')}
          </div>
          <article class="card">
            <span class="pill">当堂验收与延伸</span>
            <h3>4 分制离堂条量规 · 作业 · 次课复测</h3>
            <p><b>当堂评价标准：</b>${esc(lesson.assessment)}</p>
            <p><b>课后迁移作业：</b>${esc(lesson.homework)}</p>
            <p><b>次课前 3 分钟无提示复测：</b>${esc(lesson.recall)}</p>
          </article>
        </div>
      </section>

      <section class="ov-sec" id="worksheet">
        <div class="ov-sec-head">
          <h2>📝 可复印随堂学习单（A4 学生人手一页）</h2>
        </div>
        <div class="worksheet-sheet">
          <p style="display:flex;justify-content:space-between;flex-wrap:wrap;font-weight:700;margin-top:0">
            <span>${esc(lesson.book)} · 《${esc(lesson.title)}》随堂探究单</span>
            <span>班级：__________　姓名：__________</span>
          </p>
          <ol>${lesson.worksheet.map(w => `<li>${esc(w)}</li>`).join('')}</ol>
        </div>
      </section>

      <section class="ov-sec" id="film">
        <div class="ov-sec-head">
          <h2>🎬 公开课说课展示与课堂实录拍摄分镜</h2>
        </div>
        <div class="grid-2">${shotCards}</div>
      </section>

      <section class="ov-sec coach-box" id="coach">
        <span class="pill shy">✨ KeepWork AI 课程互动助手无缝衔接</span>
        <h2 style="margin:6px 0">在 AIChat 中导入本课教案与 H5 课件备课、试讲</h2>
        <p style="margin:4px 0;font-size:14.5px">复制下方备课指令发送给「AI课程互动助手」，即可自动绑定本课逐页讲稿、大屏上下文与小布米互动话术：</p>
        <textarea id="aichat-prompt-text" readonly aria-label="AIChat备课请求">${esc(buildAIChatPrompt(lesson))}</textarea>
        <div class="btn-row">
          <button type="button" class="btn primary sm" id="copy-aichat-btn">📋 复制备课指令</button>
          <a class="btn sm" href="https://keepwork.com/api/raw/official/apps/tools/AIChat/release/AIChat_v1.html?skill=local-classroom-interaction-assistant&amp;classroomMode=prepare" target="_blank" rel="noopener noreferrer">进入 AI课程互动助手 ↗</a>
        </div>
      </section>

      <section class="ov-sec" id="sources">
        <div class="ov-sec-head">
          <h2>📚 课程标准依据与教学参考材料</h2>
        </div>
        <div class="card">
          <ul>
            ${lesson.sources.map(([title, url, use]) => `
              <li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(title)}</b></a>：${esc(use)}</li>
            `).join('')}
          </ul>
        </div>
      </section>
    `;
  }

  function renderStage(n) {
    const p = pages[n - 1];
    const rail = pages.map((item, idx) => {
      const num = idx + 1;
      const icon = item.robot ? '🤖' : item.demo ? '✨' : '';
      return `
        <a class="rail-dot ${item.robot ? 'is-robot' : ''}" href="${hashFor(num)}"
           ${num === n ? 'aria-current="step"' : ''} title="P${num} ${esc(item.title)}">
          P${num}${icon ? ' ' + icon : ''}
        </a>
      `;
    }).join('');

    const hasDemo = Boolean(p.demo);

    return `
      <nav class="slide-rail" aria-label="课件页码快速跳转">${rail}</nav>

      <article class="smart-stage ${p.robot ? 'is-robot-slide' : ''}">
        <div class="stage-header">
          <div class="btn-row">
            <span class="pill">第 ${n} / ${pages.length} 页 · ${esc(p.time)} 分钟</span>
            <span class="pill">${esc(p.phase)}</span>
            ${p.robot ? `<span class="pill robot">🤖 小布米出场：${esc(p.robot)}</span>` : ''}
            ${p.demo ? `<span class="pill demo">✨ 交互演示动画</span>` : ''}
          </div>
          <div class="btn-row">
            ${embedded && canComposeSend
              ? (p.robot
                ? `<button type="button" class="btn warm sm" id="activate-ai-btn">🤖 召唤小布米进入角色互动</button>`
                : `<button type="button" class="btn primary sm" id="activate-ai-btn">👩‍🏫 AI 助教讲解本页</button>`)
              : ''}
            <button type="button" class="btn sm" id="speak-body-btn">🔊 朗读本页核心句</button>
          </div>
        </div>

        <h1>${esc(p.title)}</h1>

        <div class="stage-layout ${hasDemo ? '' : 'single-col'}">
          <div>
            <div class="teaching-card">${esc(p.body)}</div>
            <div class="task-callout">
              <strong>本页学生任务</strong>${esc(p.task)}
            </div>
            ${p.cards?.length ? `
              <div class="cue-cards">
                ${p.cards.map(c => `<span class="cue-chip">${esc(c)}</span>`).join('')}
              </div>
            ` : ''}
            ${renderStaticGrids(p)}
          </div>
          ${hasDemo ? `<div id="interactive-demo-mount"></div>` : ''}
        </div>

        ${p.robot ? `<div id="bumi-dock-mount"></div>` : ''}
      </article>

      <div class="stage-nav">
        <div class="btn-row">
          ${n > 1 ? `<a class="btn" href="${hashFor(n - 1)}">← 上一页（P${n - 1}）</a>` : `<a class="btn" href="#overview">‹ 返回备课总览</a>`}
          ${n < pages.length
            ? `<a class="btn primary" href="${hashFor(n + 1)}">下一页：${esc(pages[n].title)}（P${n + 1}）→</a>`
            : `<a class="btn primary" href="#assessment">🎉 完成课堂放映 · 查看板书与离堂评价</a>`}
        </div>
        <div class="btn-row">
          <a class="btn sm" href="#overview">📋 查看全课详案</a>
        </div>
      </div>

      <details class="teacher-drawer">
        <summary>👩‍🏫 教师本页授课提词、典型迷思诊断与 AI 助教追问口径（点击展开）</summary>
        <div class="drawer-grid">
          <div><b>教师提问与预设引导</b>${esc(p.teacher)}</div>
          <div><b>完成标志与翻页衔接</b>${esc(p.advance)}</div>
          ${p.misconception ? `<div><b>典型迷思与纠偏</b>${esc(p.misconception)}</div>` : ''}
          <div><b>AI 课程互动助手协同</b>${esc(aiTeachingCue(p))}</div>
        </div>
      </details>
    `;
  }

  function render() {
    if (speechAvailable) speechSynthesis.cancel();
    const m = /^#p([1-9]\d?)$/.exec(location.hash);
    current = m && Number(m[1]) <= pages.length ? Number(m[1]) : 0;

    renderTopbar();
    main.innerHTML = current ? renderStage(current) : renderOverview();

    if (current && window.mountLessonInteractive) {
      const p = pages[current - 1];
      window.mountLessonInteractive(
        document.getElementById('interactive-demo-mount'),
        document.getElementById('bumi-dock-mount'),
        p,
        lesson,
        speakText
      );
      const activeDot = document.querySelector('.rail-dot[aria-current="step"]');
      activeDot?.scrollIntoView({ inline: 'center', block: 'nearest' });
      window.scrollTo(0, 0);
    } else if (!current) {
      window.mountLessonInteractive?.(null, null, {}, lesson, speakText);
      const anchor = location.hash;
      if (anchor && anchor !== '#overview') {
        const el = document.querySelector(anchor);
        if (el) el.scrollIntoView({ block: 'start' });
      } else {
        window.scrollTo(0, 0);
      }
    }

    document.title = `${lesson.subject}《${lesson.title}》${current ? ' · P' + current + ' 课堂放映' : ' · 小布米教师示范课与详案'}`;
  }

  document.addEventListener('click', event => {
    if (event.target.closest('#fullscreen-btn')) {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      return;
    }

    if (event.target.closest('#print-plan-btn')) {
      window.print();
      return;
    }

    if (event.target.closest('#expand-all-btn')) {
      main.querySelectorAll('.step-item').forEach(d => { d.open = true; });
      return;
    }

    if (event.target.closest('#collapse-all-btn')) {
      main.querySelectorAll('.step-item').forEach((d, idx) => {
        d.open = Boolean(pages[idx]?.robot);
      });
      return;
    }

    if (event.target.closest('#copy-aichat-btn')) {
      const field = document.getElementById('aichat-prompt-text');
      const btn = document.getElementById('copy-aichat-btn');
      if (field) {
        field.select();
        navigator.clipboard?.writeText(field.value).then(() => {
          btn.textContent = '✅ 已复制备课指令';
        }).catch(() => {
          btn.textContent = '已选中，请按 Ctrl+C 复制';
        });
      }
      return;
    }

    if (event.target.closest('#activate-ai-overview-btn')) {
      sendHost('tool:compose-send', {
        requestId: 'lesson-activate-' + Date.now(),
        text: `请激活当前课程《${lesson.title}》并加载本课教案，准备开始上课。`,
        waitForCompletion: false
      });
      return;
    }

    if (event.target.closest('#activate-ai-btn') && current > 0) {
      const p = pages[current - 1];
      const promptText = p.robot
        ? `请激活当前课程，读取屏幕第 ${current} 页，直接让小布米以「${p.robot}」第一人称开口与同学互动（1～3句短话，不说铺垫、不剧透）。`
        : `请激活当前课程，读取屏幕第 ${current} 页，直接以老师口吻为同学们正常讲课（3～5句口语短句，不说多余铺垫）。`;
      sendHost('tool:compose-send', {
        requestId: 'lesson-activate-' + Date.now(),
        text: promptText,
        waitForCompletion: false
      });
      return;
    }

    if (event.target.closest('#speak-body-btn') && current > 0) {
      speakText(pages[current - 1].body);
      return;
    }

    // Safe blob download inside sandboxed course iframe for .md
    const markdownLink = event.target.closest('a[download][href$="-design.md"]');
    if (!current && embedded && markdownLink) {
      event.preventDefault();
      const file = new Blob([designMarkdown(lesson)], { type: 'text/markdown;charset=utf-8' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(file);
      link.href = url;
      link.download = id + '-design.md';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  });

  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('textarea,input,select')) return;
    if (e.key === 'f' || e.key === 'F') {
      document.getElementById('fullscreen-btn')?.click();
      return;
    }
    if (!current) return;
    if ((e.key === 'ArrowRight' || e.key === 'PageDown') && current < pages.length) {
      e.preventDefault();
      location.hash = hashFor(current + 1);
    } else if ((e.key === 'ArrowLeft' || e.key === 'PageUp') && current > 1) {
      e.preventDefault();
      location.hash = hashFor(current - 1);
    } else if (e.key === 'Escape') {
      location.hash = '#overview';
    }
  });

  function collectLiveScreenState() {
    const live = [];
    const demoStatus = main.querySelector('.demo-status')?.textContent?.trim();
    if (demoStatus) live.push('当前实验台实时反馈：' + demoStatus);
    const introDraft = main.querySelector('#student-intro-draft')?.value?.trim();
    if (introDraft) live.push('学生当前输入的展签草稿：“' + introDraft + '”');
    const predBtns = [...main.querySelectorAll('#pred-grid [data-pcell]')];
    if (predBtns.length === 4) {
      const bits = predBtns.map(b => b.getAttribute('aria-pressed') === 'true' ? '1' : '0');
      live.push(`学生当前 2×2 左视图涂格：[${bits.slice(0, 2).join('')}/${bits.slice(2, 4).join('')}]`);
    }
    const matches = [...main.querySelectorAll('[data-match]')].map(s => `${s.dataset.match.toUpperCase()}=${s.value || '未选'}`);
    if (matches.length) live.push('学生当前模型C配对：' + matches.join('，'));
    const card1Open = main.querySelector('#mcard-1.revealed');
    const card2Open = main.querySelector('#mcard-2.revealed');
    if (main.querySelector('#mcard-1')) {
      live.push(`屏幕暗卡状态：暗卡1=${card1Open ? '已翻开' : '未翻开锁定'}，暗卡2=${card2Open ? '已翻开' : '未翻开锁定'}`);
    }
    const posterArt = main.querySelector('#poster-art')?.textContent?.trim();
    if (posterArt) live.push('班级海报画板状态：' + posterArt);
    return live;
  }

  window.addEventListener('message', e => {
    const m = e.data;
    if (!embedded || e.source !== parent || m?.channel !== channel) return;
    if (m.type === 'host:always-on-top-support') {
      const nextCompose = Boolean(m.composeSendSupported);
      if (nextCompose !== canComposeSend) {
        canComposeSend = nextCompose;
        render();
      }
      if (m.supported) sendHost('tool:always-on-top', { enabled: true });
    } else if (m.type === 'host:get-tool-context') {
      const p = pages[current - 1];
      const pageMode = current === 0 ? 'overview' : p?.robot ? 'roleplay' : 'lecture';
      const modeDirective = pageMode === 'roleplay'
        ? [
            `【本页授课模式：小布米角色扮演互动模式（角色：${p.robot}）】`,
            `【角色开场白】“${p.robotLine || p.body}”`,
            `【角色扮演要求】听懂指令后第一句直接以第一人称扮演小布米（「${p.robot}」）开口向学生发起互动（控制在 1～3 句口语短话，适合直接语音播放）！严禁说“好的老师”等铺垫，严禁用第三人称念教师备注，严禁提前剧透正确答案${p.secret ? `（暗卡秘密原因“${p.secret}”必须等学生先开口问出 What’s the matter? 后才能揭晓！）` : ''}。`,
            ...(p.dialogues?.length ? p.dialogues.map(([branch, line]) => `【课堂分支·${branch}】${line}`) : [])
          ]
        : pageMode === 'lecture'
        ? [
            '【本页授课模式：正常课堂讲课模式】',
            '【正常讲课要求】本页为常规授课页（非角色扮演），听懂指令后第一句直接模拟亲切自然的现场老师口吻向学生开讲（控制在 3～5 句口语短句，适合直接语音播放，不说“好的老师”等铺垫），结合教案与下方屏幕交互演示点透重点并抛出本页任务后停下交还老师。'
          ]
        : ['【本页视图：教师备课与40分钟详案总览】简短确认本课教案已就绪，提示两次小布米互动高光页码，等老师进入第1页开课。'];
      const context = [
        `${lesson.book} · 《${lesson.title}》（小布米进班 40 分钟示范课）`,
        ...(lessonPlanUrl ? [`配套教案地址：${lessonPlanUrl}`] : []),
        `核心目标：${lesson.goal}`,
        p ? `当前屏幕页码：P${current}/${pages.length} · ${p.phase} · ${p.title}（${p.time} 分钟）` : '当前屏幕页码：教师备课与完整详案工作台（#overview）',
        ...modeDirective,
        ...(p
          ? [
              `屏幕核心正文：${p.body}`,
              `本页学生任务：${p.task}`,
              ...(p.cards?.length ? [`屏幕提示句卡：${p.cards.join(' ｜ ')}`] : []),
              ...(p.demoSummary ? [`右侧H5交互演示：${p.demoSummary}`] : []),
              ...collectLiveScreenState(),
              ...(p.modelLine ? [`验证后受托十秒示范：${p.modelLine}`] : []),
              ...(p.secret ? [`学生发问后才揭晓的暗卡原因：${p.secret}`] : []),
              ...(p.reply ? [`建议合适后的角色回应：${p.reply}`] : []),
              `参考授课提示（勿直接照念标签）：${p.teacher}`,
              `完成标志：${p.advance}`
            ]
          : [lesson.context, ...lesson.objectives, lesson.focus])
      ].join('\n');
      sendHost('tool:tool-context', {
        requestId: m.requestId,
        context,
        ...(lessonPlanUrl ? { lessonPlanUrl } : {}),
        courseTitle: `${lesson.subject}《${lesson.title}》`,
        pageNo: current,
        totalPages: pages.length,
        pageMode,
        ...(p?.robot ? { robotRole: p.robot } : {})
      });
    }
  });

  window.addEventListener('pagehide', () => {
    if (speechAvailable) speechSynthesis.cancel();
    sendHost('tool:always-on-top', { enabled: false });
  });
  window.addEventListener('hashchange', render);

  document.body.dataset.subject = id;
  document.documentElement.style.setProperty('--accent', lesson.accent);
  render();
  sendHost('tool:ready', { capabilities: ['tool-context'] });
})();
