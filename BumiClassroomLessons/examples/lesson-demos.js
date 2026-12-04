// Interactive classroom demonstrations, Canvas/SVG animations, and Bumi remote rehearsal dock.
(() => {
  'use strict';

  let activeCleanup = null;

  function stopActiveDemo() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch {}
    }
    activeCleanup = null;
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    canvas.style.aspectRatio = `${logicalW} / ${logicalH}`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  // ==================== 1. SHARED BUMI CLASSROOM & XIAOMI REMOTE DOCK ====================
  function mountBumiDock(container, p, lesson, speakText) {
    const targetName = lesson.id === 'chinese'
      ? (p.readback ? '94cm 标尺停靠点' : '科学展审稿席')
      : lesson.id === 'math'
      ? (p.start === 9 || p.robot.includes('正面') ? '积木桌左面取证点' : '左脚印观察站')
      : '自愿组 / 紫衣SHY同学桌旁';

    const state = {
      x: 82,
      y: 150,
      targetX: 248,
      targetY: 112,
      angle: 0,
      walking: 0,
      wave: 0,
      shake: 0,
      speaking: false,
      unlockedSecret: false,
      unlockedReply: false,
      cmdCopied: false
    };

    const defaultCmd = lesson.id === 'math'
      ? '小布米，往前走两步'
      : lesson.id === 'english'
      ? '小布米，走到自愿组课桌旁'
      : '小布米，往前走一步';

    container.innerHTML = `
      <div class="bumi-dock">
        <div class="bumi-floor-wrap">
          <canvas id="bumi-mini-canvas" aria-label="小布米教室走位与角色排练沙盘"></canvas>
        </div>
        <div class="bumi-controls-col">
          <h3>
            <span class="pill robot">🤖 小布米角色：${esc(p.robot)}</span>
            <span class="pill shy">🎯 目标停点：${esc(targetName)}</span>
          </h3>
          <div class="bumi-bubble" id="bumi-live-line">“${esc(p.robotLine || p.body)}”</div>
          <div class="remote-pad" role="group" aria-label="模拟小米蓝牙遥控器">
            <small>🎮 小米遥控器排练：</small>
            <button type="button" data-rc="up" title="前进一步">↑ 前进</button>
            <button type="button" data-rc="down" title="后退一步">↓ 后退</button>
            <button type="button" data-rc="left" title="左转">← 左转</button>
            <button type="button" data-rc="right" title="右转">→ 右转</button>
            <button type="button" data-rc="goto">📍 一键走到停点</button>
            <button type="button" data-rc="wave">👋 挥手</button>
            <button type="button" data-rc="shake">🤝 握手致谢</button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn primary sm" data-voice="open">
              🔊 ${p.readback ? '读回学生写的介绍' : '播放角色开场台词'}
            </button>
            ${p.modelLine ? `<button type="button" class="btn sm" data-voice="model">📐 验证后 · 听10秒对齐示范</button>` : ''}
            ${p.secret ? `<button type="button" class="btn sm" data-voice="secret">🔓 学生发问后 · 播暗卡原因</button>` : ''}
            ${p.reply ? `<button type="button" class="btn sm" data-voice="reply" ${p.secret ? 'disabled' : ''}>💬 建议合适 · 播角色回应</button>` : ''}
            <button type="button" class="btn sm" data-copy-bumi="${esc(defaultCmd)}">📋 复制主聊天真机口令</button>
          </div>
          ${p.dialogues?.length ? `
            <div class="script-branches">
              ${p.dialogues.map(([tag, text], idx) => `
                <div class="branch-card ${idx === 2 ? 'shy-branch' : ''}">
                  <b>${esc(tag)}</b>
                  <span>${esc(text)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const canvas = container.querySelector('#bumi-mini-canvas');
    const lineEl = container.querySelector('#bumi-live-line');
    const replyBtn = container.querySelector('[data-voice="reply"]');
    const ctx = setupHiDPICanvas(canvas, 400, 200);
    let raf = 0;
    let autoTarget = null;

    function drawStage(ts) {
      const t = ts * 0.001;
      if (autoTarget) {
        const dx = autoTarget.x - state.x;
        const dy = autoTarget.y - state.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2.5) {
          state.angle = Math.atan2(dy, dx);
          state.x += (dx / dist) * 2.1;
          state.y += (dy / dist) * 2.1;
          state.walking = 0.3;
        } else {
          autoTarget = null;
          state.wave = 1.2;
        }
      }
      if (state.walking > 0) state.walking = Math.max(0, state.walking - 0.02);
      if (state.wave > 0) state.wave = Math.max(0, state.wave - 0.025);
      if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.025);

      ctx.fillStyle = '#f5efe4';
      ctx.fillRect(0, 0, 400, 200);

      // Floor grid tiles
      ctx.strokeStyle = 'rgba(130, 108, 80, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 400; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 36); ctx.lineTo(gx, 200); ctx.stroke();
      }
      for (let gy = 36; gy <= 200; gy += 36) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(400, gy); ctx.stroke();
      }

      // Top smartboard & podium
      ctx.fillStyle = '#1e3a34';
      ctx.fillRect(70, 6, 220, 24);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('智慧大屏 · ' + lesson.subject + '《' + lesson.title + '》', 96, 22);

      // Teacher icon with remote on left
      ctx.fillStyle = '#0f766e';
      ctx.beginPath(); ctx.arc(32, 62, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(43, 58, 12, 6);
      ctx.fillStyle = '#475569';
      ctx.font = '10px sans-serif';
      ctx.fillText('教师遥控', 14, 86);

      // Desks & Purple SHY student
      const desks = [
        { x: 165, y: 74, label: '第1组', shy: false },
        { x: 318, y: 74, label: '第2组', shy: false },
        { x: 318, y: 146, label: '紫衣SHY同学', shy: true }
      ];
      desks.forEach(d => {
        ctx.fillStyle = '#c68b59';
        ctx.fillRect(d.x - 32, d.y - 14, 64, 28);
        ctx.fillStyle = d.shy ? '#7c3aed' : '#3b82f6';
        ctx.beginPath(); ctx.arc(d.x, d.y + 22, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.font = '10px sans-serif';
        ctx.fillText(d.label, d.x - 26, d.y + 4);
      });

      // Glowing Target Station Ring
      const pulse = 18 + Math.sin(t * 4) * 3;
      ctx.save();
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(state.targetX, state.targetY, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#9a3412';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(targetName, state.targetX - 38, state.targetY - 24);

      // Draw 94cm Bumi Robot (white round head + orange chest arc + bipedal legs)
      const legSwing = state.walking > 0 ? Math.sin(t * 16) * 5 : 0;
      const bob = state.walking > 0 ? Math.abs(Math.sin(t * 16)) * 2.5 : Math.sin(t * 2.5) * 1;
      ctx.save();
      ctx.translate(state.x, state.y - bob);

      // Shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath(); ctx.ellipse(0, 24 + bob, 15, 6, 0, 0, Math.PI * 2); ctx.fill();

      // Legs
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, 10); ctx.lineTo(-6 - legSwing * 0.4, 22 + legSwing * 0.5);
      ctx.moveTo(5, 10); ctx.lineTo(6 + legSwing * 0.4, 22 - legSwing * 0.5);
      ctx.stroke();

      // Torso + signature orange arc
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-11, -6, 22, 18, 6) : ctx.rect(-11, -6, 22, 18);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 1, 6.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

      // Arms (wave or handshake)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-11, -2); ctx.lineTo(-17, 7);
      const rightArmY = state.wave > 0 ? -14 + Math.sin(t * 18) * 5 : state.shake > 0 ? 0 : 7;
      const rightArmX = state.shake > 0 ? 22 : 17;
      ctx.moveTo(11, -2); ctx.lineTo(rightArmX, rightArmY);
      ctx.stroke();

      if (state.shake > 0) {
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('🤝 赞！', 18, -8);
      }

      // Head (slight curious tilt when waiting)
      ctx.save();
      ctx.translate(0, -16);
      if (!state.walking && state.wave <= 0) ctx.rotate(Math.sin(t * 2) * 0.06);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Visor eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7.5, -3.5, 15, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-3.5, -0.5, 1.8, 0, Math.PI * 2);
      ctx.arc(3.5, -0.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Speaking sound waves
      if (state.speaking) {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.8;
        const r = 18 + ((t * 22) % 12);
        ctx.beginPath(); ctx.arc(0, -16, r, -0.7, 0.7); ctx.stroke();
      }

      // Role name tag
      ctx.fillStyle = '#7c2d12';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('Bumi · 94cm', -28, -31);
      ctx.restore();

      raf = requestAnimationFrame(drawStage);
    }

    raf = requestAnimationFrame(drawStage);

    container.addEventListener('click', ev => {
      const rc = ev.target.closest('[data-rc]');
      if (rc) {
        autoTarget = null;
        const cmd = rc.dataset.rc;
        if (cmd === 'up') {
          state.x = Math.max(28, Math.min(372, state.x + Math.cos(state.angle) * 22));
          state.y = Math.max(50, Math.min(182, state.y + Math.sin(state.angle) * 22));
          state.walking = 1;
        } else if (cmd === 'down') {
          state.x = Math.max(28, Math.min(372, state.x - Math.cos(state.angle) * 18));
          state.y = Math.max(50, Math.min(182, state.y - Math.sin(state.angle) * 18));
          state.walking = 1;
        } else if (cmd === 'left') {
          state.angle -= Math.PI / 4;
          state.walking = 0.5;
        } else if (cmd === 'right') {
          state.angle += Math.PI / 4;
          state.walking = 0.5;
        } else if (cmd === 'goto') {
          autoTarget = { x: state.targetX, y: state.targetY };
        } else if (cmd === 'wave') {
          state.wave = 1.6;
        } else if (cmd === 'shake') {
          state.shake = 1.8;
        }
        return;
      }

      const copyBtn = ev.target.closest('[data-copy-bumi]');
      if (copyBtn) {
        const text = copyBtn.dataset.copyBumi;
        navigator.clipboard?.writeText(text).then(() => {
          copyBtn.textContent = '✅ 已复制：' + text;
        }).catch(() => {
          lineEl.textContent = '主聊天口令：' + text;
        });
        return;
      }

      const vBtn = ev.target.closest('[data-voice]');
      if (!vBtn) return;
      const kind = vBtn.dataset.voice;
      let text = p.robotLine || p.body;
      if (kind === 'open' && p.readback) {
        const draftEl = document.querySelector('#student-intro-draft');
        text = draftEl?.value.trim() || '大家好，我是小布米，身高大约94厘米，比你们的课桌高一点儿。';
      } else if (kind === 'model') {
        text = p.modelLine;
      } else if (kind === 'secret') {
        text = p.secret;
        state.unlockedSecret = true;
        if (replyBtn) replyBtn.disabled = false;
      } else if (kind === 'reply') {
        text = p.reply;
        state.shake = 1.8;
      }
      lineEl.textContent = '“' + text + '”';
      state.speaking = true;
      speakText(text, () => { state.speaking = false; });
      setTimeout(() => { state.speaking = false; }, 3800);
    });

    return () => cancelAnimationFrame(raf);
  }

  // ==================== 2. CHINESE 《太阳》 DEMOS ====================
  function renderChineseDemo(host, p, speakText) {
    const kind = p.demo;

    if (kind === 'sun-intro') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>☀️ 太阳极紫外动态观测台（NASA SDO 着色图 vs 科学测量）</strong>
            <span class="pill demo">点击探测工具试试</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="sun-corona-cv"></canvas></div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-probe="ruler">📏 拿尺子直接量照片？</button>
            <button type="button" class="btn sm" data-probe="hand">🌡️ 凭阳光照在身上的暖意猜温度？</button>
            <button type="button" class="btn sm primary" data-probe="science">🔬 看说明文作者怎样用证据讲清</button>
          </div>
          <p class="demo-status" role="status" id="sun-probe-msg">太阳离我们那么远，只看左边的天文照片，能直接读出它有多大、多少摄氏度吗？点上方工具试一试。</p>
        </div>
      `;
      const cv = host.querySelector('#sun-corona-cv');
      const msg = host.querySelector('#sun-probe-msg');
      const ctx = setupHiDPICanvas(cv, 480, 230);
      let mode = 'idle';
      let raf = 0;
      const sunImg = new Image();
      sunImg.src = 'sun.jpg';

      function frame(ts) {
        const t = ts * 0.001;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, 480, 230);
        // Stars
        for (let i = 0; i < 28; i++) {
          const sx = (i * 97) % 480, sy = (i * 53) % 230;
          ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.35 * Math.sin(t * 2 + i)})`;
          ctx.fillRect(sx, sy, 2, 2);
        }
        // Pulsing corona glow
        const cx = 150, cy = 115, r = 74 + Math.sin(t * 3) * 3;
        const grad = ctx.createRadialGradient(cx, cy, 42, cx, cy, r + 32);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0.95)');
        grad.addColorStop(0.65, 'rgba(234, 88, 12, 0.45)');
        grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy, r + 32, 0, Math.PI * 2); ctx.fill();

        if (sunImg.complete && sunImg.naturalWidth) {
          ctx.save();
          ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(sunImg, cx - 72, cy - 72, 144, 144);
          ctx.restore();
        }

        // Info HUD on right
        ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
        ctx.fillRect(256, 26, 204, 178);
        ctx.fillStyle = '#fdba74';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('课堂待解三问', 272, 50);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '12.5px sans-serif';
        ctx.fillText('① 太阳到底离地球有多远？', 272, 80);
        ctx.fillText('② 太阳比地球大多少？', 272, 108);
        ctx.fillText('③ 太阳表面有多热？', 272, 136);

        if (mode === 'ruler') {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(82, 186, 136, 14);
          ctx.fillStyle = '#1e293b';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText('屏幕直径仅 4 厘米？错！', 92, 197);
        } else if (mode === 'science') {
          ctx.fillStyle = '#86efac';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('✓ 靠列数字、作比较、举例子！', 272, 172);
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      host.addEventListener('click', e => {
        const b = e.target.closest('[data-probe]');
        if (!b) return;
        mode = b.dataset.probe;
        host.querySelectorAll('[data-probe]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        if (mode === 'ruler') {
          msg.textContent = '❌ 拿尺子量照片只有几厘米！照片经过了缩小与极紫外着色，看不出真实距离和体积。';
        } else if (mode === 'hand') {
          msg.textContent = '❌ 阳光照在脸上暖洋洋只有几十摄氏度，那是隔了1.5亿千米之后的感觉，不是太阳表面真正的温度！';
        } else {
          msg.textContent = '✅ 眼睛摸不着、尺子够不到时，说明文作者用“可靠数据＋熟悉参照物＋生活例子”把太阳讲得明明白白！';
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    if (kind === 'sun-structure') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>📜 全文 8 个自然段结构切分台</strong>
            <span class="pill demo">点击两段之间的分界处切一刀</span>
          </div>
          <div class="demo-controls" id="para-row" style="gap:4px">
            ${[
              '① 远', '② 大', '③ 热', '④ 动植物生长', '⑤ 云雨雪', '⑥ 风的形成', '⑦ 杀菌防病', '⑧ 光明温暖'
            ].map((t, i) => `
              <span class="cue-chip" style="font-size:13px;padding:6px 9px" data-para="${i + 1}">${t}</span>
              ${i < 7 ? `<button type="button" class="btn sm" data-cut="${i + 1}" title="在第${i + 1}段后划分">✂</button>` : ''}
            `).join('')}
          </div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-word="temp">对比：“很热” vs “摄氏度 (℃)”</button>
            <button type="button" class="btn sm" data-word="vapor">辨析：“水蒸气”看不看得见？</button>
          </div>
          <p class="demo-status" role="status" id="struct-status">默读全文标出自然段：作者从哪一段开始，从“太阳本身的特点”转向“太阳与人类生活的关系”？点 ✂ 试一试。</p>
        </div>
      `;
      const status = host.querySelector('#struct-status');
      host.addEventListener('click', e => {
        const cut = e.target.closest('[data-cut]');
        if (cut) {
          const n = Number(cut.dataset.cut);
          host.querySelectorAll('[data-cut]').forEach(el => el.setAttribute('aria-pressed', String(el === cut)));
          host.querySelectorAll('[data-para]').forEach(el => {
            const idx = Number(el.dataset.para);
            el.style.background = idx <= n ? '#fbece5' : '#e0f2fe';
            el.style.borderColor = idx <= n ? '#943b1b' : '#0369a1';
          });
          if (n === 3) {
            status.textContent = '✅ 切得太准了！第 1–3 段写太阳本身的三大特点（远、大、热）；第 4–8 段转向太阳与地球万物的密切关系！';
          } else {
            status.textContent = `🤔 如果在第 ${n} 段后切开：再看看第 3 段写的是“温度高（热）”，第 4 段开头“太阳虽然离我们很远，但是它和我们的关系非常密切”才是过渡句哦！`;
          }
        }
        const w = e.target.closest('[data-word]');
        if (w) {
          status.textContent = w.dataset.word === 'temp'
            ? '🌡️ “温度很高”每个人标准不同；加上单位“摄氏度（℃）”，全世界读者就有了统一、可核对的温度标尺！'
            : '💧 水蒸气是看不见的气体；烧水壶口看到的“白气”和天上的“云”，其实是水蒸气遇冷变成的无数小水滴！';
        }
      });
      return null;
    }

    if (kind === 'sun-distance') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🚀 “远”：1.5 亿千米星际旅程模拟器</strong>
            <span class="pill demo">切换交通方式看耗时动画</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="dist-race-cv"></canvas></div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-mode="walk" aria-pressed="true">🚶 日夜不停步行（约3500年）</button>
            <button type="button" class="btn sm" data-mode="plane">✈️ 坐飞机（二十几年）</button>
            <button type="button" class="btn sm" data-mode="light">⚡ 太阳光速（约8分20秒）</button>
            <button type="button" class="btn sm" data-word-test="approx">🔍 删掉“约”字行吗？</button>
          </div>
          <p class="demo-status" role="status" id="dist-msg">单看“1.5亿千米”数字太大不好想象；加上步行 3500 年、坐飞机二十几年的例子，遥远的距离一下子有画面了！</p>
        </div>
      `;
      const cv = host.querySelector('#dist-race-cv');
      const msg = host.querySelector('#dist-msg');
      const ctx = setupHiDPICanvas(cv, 480, 195);
      let mode = 'walk';
      let progress = 0;
      let raf = 0;

      function frame(ts) {
        const t = ts * 0.001;
        const speed = mode === 'walk' ? 0.0022 : mode === 'plane' ? 0.009 : 0.032;
        progress = (progress + speed) % 1;

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 480, 195);

        // Dashed orbit track
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(64, 96); ctx.lineTo(416, 96); ctx.stroke();
        ctx.setLineDash([]);

        // Earth
        ctx.fillStyle = '#2563eb';
        ctx.beginPath(); ctx.arc(54, 96, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.arc(48, 90, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('地球', 41, 136);

        // Sun
        const sr = 34 + Math.sin(t * 4) * 2;
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.arc(424, 96, sr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(424, 96, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fed7aa';
        ctx.fillText('太阳', 411, 146);

        // Distance bracket
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('日地平均距离：约 1.5 亿千米（150,000,000 km）', 102, 34);

        // Moving traveler
        const tx = 80 + progress * 308;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(80, 93, tx - 80, 6);
        ctx.font = '22px sans-serif';
        ctx.fillText(mode === 'walk' ? '🚶' : mode === 'plane' ? '✈️' : '⚡', tx - 10, 88);

        const totalLabel = mode === 'walk'
          ? `已走 ${Math.round(progress * 3500)} 年 / 全程约 3500 年`
          : mode === 'plane'
          ? `已飞 ${(progress * 23).toFixed(1)} 年 / 全程二十几年`
          : `光已跑 ${Math.round(progress * 500)} 秒 / 全程约 500 秒（8分20秒）`;
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(totalLabel, 130, 172);

        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      host.addEventListener('click', e => {
        const b = e.target.closest('[data-mode]');
        if (b) {
          mode = b.dataset.mode;
          progress = 0;
          host.querySelectorAll('[data-mode]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
          msg.textContent = mode === 'walk'
            ? '🚶 就算日夜不停地走，差不多要走 3500 年！从商朝走到今天还没走到太阳呢。'
            : mode === 'plane'
            ? '✈️ 坐每小时几百千米的飞机，也要飞二十几年——从小学生的年纪一直飞到三十多岁！'
            : '⚡ 拓展知识：每秒跑 30 万千米的太阳光，穿过这 1.5 亿千米也要跑约 8 分 20 秒！';
        }
        if (e.target.closest('[data-word-test]')) {
          msg.textContent = '🔎 不能删掉“约”字！地球绕太阳公转轨道是椭圆，日地距离有近有远，“约1.5亿千米”体现了科普说明文用词的严谨准确。';
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    if (kind === 'sun-volume' || kind === 'sun-editor') {
      const isEditor = kind === 'sun-editor';
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>${isEditor ? '📝 科学展小编辑审稿台：帮小布米退回错展签' : '🌍 “大”：拿熟悉的地球作参照（130万份体积）'}</strong>
            <span class="pill demo">${isEditor ? '点击错词完成红笔校对' : '切换参照物开关'}</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="vol-scale-cv"></canvas></div>
          ${isEditor ? `
            <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:#fff7ed;border:1.5px dashed #ea580c">
              <div style="font-size:13px;color:#9a3412;font-weight:700">小布米交来的初稿（点击有科学错误的词）：</div>
              <p style="margin:6px 0;font-size:17px;font-weight:700" id="draft-sentence">
                “太阳的 <button type="button" class="btn sm warm" data-fix="wrong-dim">直径</button>
                <button type="button" class="btn sm" data-fix="keep-approx">大约</button> 是地球的
                <button type="button" class="btn sm" data-fix="keep-num">130万倍</button>。”
              </p>
            </div>
          ` : `
            <div class="demo-controls">
              <button type="button" class="btn sm" data-ref="hide">🙈 去掉地球参照物</button>
              <button type="button" class="btn sm" data-ref="show" aria-pressed="true">🌍 放入地球比体积（130万∶1）</button>
              <button type="button" class="btn sm" data-ref="diam">📏 区分“直径109倍”与“体积130万倍”</button>
            </div>
          `}
          <p class="demo-status" role="status" id="vol-msg">
            ${isEditor
              ? '小布米记住了“130万倍”，却把比较的量写错了！请先对照课本第 2 自然段，点击上面句子里的错词帮它改稿。'
              : '如果只画一个黄色大圆，谁也看不出太阳有多大；把熟悉的地球放进来作比较，尺度立刻清晰！'}
          </p>
        </div>
      `;
      const cv = host.querySelector('#vol-scale-cv');
      const msg = host.querySelector('#vol-msg');
      const ctx = setupHiDPICanvas(cv, 480, 195);
      let showEarth = true;
      let showDiam = isEditor;
      let fixed = false;
      let raf = 0;

      function frame(ts) {
        const t = ts * 0.001;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 480, 195);

        // Big Sun sphere
        const sunX = 148, sunY = 98, sunR = 74;
        const g = ctx.createRadialGradient(sunX - 18, sunY - 18, 12, sunX, sunY, sunR);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.6, '#f97316');
        g.addColorStop(1, '#c2410c');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff7ed';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('太阳（体积）', sunX - 36, sunY + 5);

        if (showEarth) {
          // Animated tiny Earth dots flying in
          for (let i = 0; i < 14; i++) {
            const pProg = ((t * 0.55 + i * 0.07) % 1);
            const ex = 355 - pProg * 165;
            const ey = 72 + Math.sin(pProg * Math.PI * 2 + i) * 18;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
          }
          // Reference Earth
          ctx.fillStyle = '#2563eb';
          ctx.beginPath(); ctx.arc(368, 72, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#4ade80';
          ctx.beginPath(); ctx.arc(366, 70, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 12.5px sans-serif';
          ctx.fillText('熟悉的地球 ＝ 1 份体积', 302, 102);
          ctx.fillStyle = '#fde047';
          ctx.fillText('约 130 万个地球才抵得上 1 个太阳体积！', 248, 128);
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '13px sans-serif';
          ctx.fillText('没有熟悉的地球作参照，这只是个普通圆圈…', 236, 98);
        }

        if (showDiam) {
          ctx.strokeStyle = fixed ? '#4ade80' : '#f87171';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sunX - sunR, 182); ctx.lineTo(sunX + sunR, 182); ctx.stroke();
          ctx.fillStyle = fixed ? '#86efac' : '#fca5a5';
          ctx.font = 'bold 11.5px sans-serif';
          ctx.fillText(
            fixed ? '✅ 已订正：比的是三维【体积】（约130万倍），不是一维直径！' : '⚠️ 注意：太阳直径约是地球的109倍；三维【体积】才是约130万倍！',
            78,
            191
          );
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      host.addEventListener('click', e => {
        const ref = e.target.closest('[data-ref]');
        if (ref) {
          host.querySelectorAll('[data-ref]').forEach(el => el.setAttribute('aria-pressed', String(el === ref)));
          if (ref.dataset.ref === 'hide') {
            showEarth = false; showDiam = false;
            msg.textContent = '🙈 去掉地球后，陌生读者根本不知道太阳到底有多大——这就是“作比较”为什么要选熟悉事物！';
          } else if (ref.dataset.ref === 'show') {
            showEarth = true; showDiam = false;
            msg.textContent = '🌍 拿大家都熟悉的地球当 1 份体积，约 130 万个地球才抵得上 1 个太阳，庞大尺度一目了然！';
          } else {
            showEarth = true; showDiam = true;
            msg.textContent = '📏 科学区分：太阳直径大约是地球的 109 倍，而三维空间占的“体积”大约是 109×109×109 ≈ 130 万倍！';
          }
        }
        const fix = e.target.closest('[data-fix]');
        if (fix) {
          if (fix.dataset.fix === 'wrong-dim') {
            fixed = true;
            const sent = host.querySelector('#draft-sentence');
            sent.innerHTML = '✅ 审校定稿：“约一百三十万个地球的<strong style="color:#15803d;text-decoration:underline">体积</strong>才能抵得上一个太阳。”（保留约数，写准比较量！）';
            msg.textContent = '🎉 找准啦！课文第 2 段比的是“体积”而不是“直径”，而且必须保留“约”字。快点下方小布米“🤝 握手致谢”吧！';
            speakText('谢谢小主编！原来一百三十万倍比的是体积，不是直径，我马上把展签改过来！');
          } else if (fix.dataset.fix === 'keep-approx') {
            msg.textContent = '💡 “大约”写得很严谨，不能删！再找找句子里把哪个几何量张冠李戴了？';
          } else {
            msg.textContent = '💡 “130万”这个数字在课文里有，但课本里是 130 万个地球的什么才能抵得上一个太阳？';
          }
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    if (kind === 'sun-temp') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🔥 “热”：0℃—5500℃ 高温实验室（钢铁碰到太阳会怎样？）</strong>
            <span class="pill demo">拖动温度滑块观察钢铁物态</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="temp-furnace-cv"></canvas></div>
          <div style="margin-top:8px;display:flex;align-items:center;gap:10px">
            <label for="temp-slider" style="font-weight:700;font-size:13.5px;margin:0">温度调节：</label>
            <input id="temp-slider" type="range" min="0" max="5500" step="50" value="5500" style="flex:1">
            <strong id="temp-readout" style="min-width:78px;color:#943b1b">5500 ℃</strong>
          </div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-temp="100">🫖 水沸腾 100℃</button>
            <button type="button" class="btn sm" data-temp="1500">🔩 钢铁熔化成水 ≈1500℃</button>
            <button type="button" class="btn sm" data-temp="5500" aria-pressed="true">☀️ 太阳表面 ≈5500℃（变成气体！）</button>
          </div>
          <p class="demo-status" role="status" id="temp-msg">太阳会发光，会发热，是个大火球。表面温度有五千多摄氏度，就是钢铁碰到它，也会变成气体！</p>
        </div>
      `;
      const cv = host.querySelector('#temp-furnace-cv');
      const slider = host.querySelector('#temp-slider');
      const readout = host.querySelector('#temp-readout');
      const msg = host.querySelector('#temp-msg');
      const ctx = setupHiDPICanvas(cv, 480, 185);
      let temp = 5500;
      let raf = 0;

      function setTemp(val) {
        temp = Number(val);
        slider.value = String(temp);
        readout.textContent = temp + ' ℃';
        if (temp < 1500) {
          msg.textContent = `当前 ${temp}℃：坚硬的钢铁还是固态金属棒（水在 100℃ 就沸腾了，但钢铁还稳稳的）。`;
        } else if (temp < 3000) {
          msg.textContent = `当前 ${temp}℃：炼钢炉温度！坚硬的钢铁已经通红熔化成滚烫的液态钢水了。`;
        } else {
          msg.textContent = `当前 ${temp}℃（太阳表面五千多摄氏度）：连最耐热的钢铁碰到它，都直接汽化变成一团气体飞散了！`;
        }
      }

      function frame(ts) {
        const t = ts * 0.001;
        const heatRatio = temp / 5500;
        ctx.fillStyle = `rgb(${Math.round(20 + heatRatio * 75)}, ${Math.round(24 + heatRatio * 18)}, 32)`;
        ctx.fillRect(0, 0, 480, 185);

        // Thermometer bar on left
        ctx.fillStyle = '#334155';
        ctx.fillRect(34, 20, 18, 142);
        const barH = Math.max(6, heatRatio * 136);
        ctx.fillStyle = temp >= 3000 ? '#facc15' : temp >= 1500 ? '#f97316' : '#38bdf8';
        ctx.fillRect(37, 159 - barH, 12, barH);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '11px sans-serif';
        ctx.fillText('5500℃', 58, 28);
        ctx.fillText('1500℃', 58, 122);
        ctx.fillText('0℃', 58, 160);

        // Steel bar / molten pool / vapor cloud in center-right
        const cx = 280, cy = 105;
        if (temp < 1500) {
          ctx.fillStyle = temp > 700 ? '#dc2626' : '#94a3b8';
          ctx.fillRect(cx - 65, cy - 16, 130, 32);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('🔩 固态钢铁棒', cx - 44, cy + 5);
        } else if (temp < 3000) {
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.ellipse(cx, cy + 18, 78 + Math.sin(t * 5) * 4, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('🫠 熔化成液态钢水', cx - 54, cy + 23);
        } else {
          // Glowing sun arc at bottom + rising gas puffs
          ctx.fillStyle = '#f97316';
          ctx.beginPath(); ctx.arc(cx, 225, 95, Math.PI, 0); ctx.fill();
          for (let i = 0; i < 9; i++) {
            const py = 135 - ((t * 48 + i * 16) % 110);
            const px = cx - 60 + i * 15 + Math.sin(t * 3 + i) * 8;
            ctx.fillStyle = `rgba(254, 240, 138, ${Math.max(0.15, (py - 20) / 120)})`;
            ctx.beginPath(); ctx.arc(px, py, 13 + (135 - py) * 0.08, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#fef9c3';
          ctx.font = 'bold 13.5px sans-serif';
          ctx.fillText('💨 钢铁直接汽化变成气体！', cx - 80, 36);
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      slider.addEventListener('input', () => setTemp(slider.value));
      host.addEventListener('click', e => {
        const b = e.target.closest('[data-temp]');
        if (!b) return;
        host.querySelectorAll('[data-temp]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        setTemp(b.dataset.temp);
      });
      return () => cancelAnimationFrame(raf);
    }

    if (kind === 'sun-chain') {
      const initialTab = p.chainTab || 'food';
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🌱 太阳与地球生活 · 动态因果链模拟剧场</strong>
            <div class="btn-row">
              <button type="button" class="btn sm" data-tab="food" aria-pressed="${initialTab === 'food'}">🌾 一碗米饭的能量链</button>
              <button type="button" class="btn sm" data-tab="water" aria-pressed="${initialTab === 'water'}">🌧️ 云、雨、风的形成</button>
            </div>
          </div>
          <div class="demo-canvas-wrap"><canvas id="chain-cv"></canvas></div>
          <div class="demo-controls" id="chain-steps"></div>
          <p class="demo-status" role="status" id="chain-msg">点击上方环节按钮，逐步观察太阳怎样一步步影响地球上的食物与天气（注意中间环节缺一不可！）。</p>
        </div>
      `;
      const cv = host.querySelector('#chain-cv');
      const stepsBox = host.querySelector('#chain-steps');
      const msg = host.querySelector('#chain-msg');
      const ctx = setupHiDPICanvas(cv, 480, 185);
      let tab = initialTab;
      let step = 3;
      let raf = 0;

      const chains = {
        food: [
          ['① 太阳发光发热', '太阳源源不断送来温暖的阳光，这是地球能量的起点。'],
          ['② 庄稼光合生长', '有了太阳，地球上的水稻、小麦和蔬菜才能发芽、抽穗、结出果实。'],
          ['③ 收获粮食与草料', '水稻成熟碾成大米，草木茂盛喂饱牛羊鱼虾。'],
          ['④ 端上餐桌的食物', '因为有了太阳→植物生长→稻米蔬果，所以人类才有了吃的穿的！']
        ],
        water: [
          ['① 地面水受热蒸发', '阳光晒热江河湖海里的水，一部分水变成看不见的水蒸气升入空中。'],
          ['② 升空遇冷凝成小水滴', '水蒸气升到高空遇到冷空气，凝结成无数极小的小水滴。'],
          ['③ 聚集成云', '无数小水滴漂浮在空中聚在一起，就成了我们抬头看见的云。'],
          ['④ 凝结落成雨或雪', '云里的小水滴越聚越多托不住了，便落下来变成雨或雪（冷热不均流动还形成了风）！']
        ]
      };

      function renderButtons() {
        stepsBox.innerHTML = chains[tab].map(([label], idx) => `
          <button type="button" class="btn sm" data-cstep="${idx}" aria-pressed="${idx === step}">${esc(label)}</button>
        `).join('');
        msg.textContent = chains[tab][step][1];
      }
      renderButtons();

      function frame(ts) {
        const t = ts * 0.001;
        ctx.fillStyle = tab === 'food' ? '#ecfdf5' : '#e0f2fe';
        ctx.fillRect(0, 0, 480, 185);

        // Sun top-left
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(46, 42, 24, 0, Math.PI * 2); ctx.fill();

        if (tab === 'food') {
          ctx.fillStyle = '#86efac';
          ctx.fillRect(0, 148, 480, 37);
          const stages = ['☀️ 太阳光热', '🌱 水稻生长', '🌾 结出稻谷', '🍚 一碗米饭'];
          stages.forEach((s, i) => {
            const active = i <= step;
            const bx = 30 + i * 112;
            ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.45)';
            ctx.strokeStyle = active ? '#15803d' : '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.fillRect(bx, 82, 92, 50);
            ctx.strokeRect(bx, 82, 92, 50);
            ctx.fillStyle = active ? '#14532d' : '#94a3b8';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(s, bx + 8, 112);
            if (i < 3) {
              ctx.fillStyle = i < step ? '#16a34a' : '#cbd5e1';
              ctx.fillText('→', bx + 97, 112);
            }
          });
        } else {
          // River at bottom
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(0, 152, 480, 33);
          // Step 0+: rising vapor
          for (let i = 0; i < 6; i++) {
            const vy = 148 - ((t * 35 + i * 18) % 90);
            ctx.fillStyle = 'rgba(14, 116, 144, 0.55)';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText('↑', 90 + i * 22, vy);
          }
          if (step >= 1) {
            ctx.fillStyle = '#0369a1';
            ctx.font = '11.5px sans-serif';
            ctx.fillText('高空遇冷 → 小水滴', 120, 52);
          }
          if (step >= 2) {
            ctx.fillStyle = '#ffffff';
            [260, 290, 320].forEach((cx, k) => {
              ctx.beginPath(); ctx.arc(cx + Math.sin(t + k) * 4, 46, 22, 0, Math.PI * 2); ctx.fill();
            });
          }
          if (step >= 3) {
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 2;
            for (let r = 0; r < 8; r++) {
              const rx = 250 + r * 14;
              const ry = 72 + ((t * 95 + r * 19) % 72);
              ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); ctx.stroke();
            }
          }
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      host.addEventListener('click', e => {
        const tb = e.target.closest('[data-tab]');
        if (tb) {
          tab = tb.dataset.tab;
          step = 3;
          host.querySelectorAll('[data-tab]').forEach(el => el.setAttribute('aria-pressed', String(el === tb)));
          renderButtons();
        }
        const sb = e.target.closest('[data-cstep]');
        if (sb) {
          step = Number(sb.dataset.cstep);
          renderButtons();
        }
      });
      return () => cancelAnimationFrame(raf);
    }

    if (kind === 'sun-measure') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>📏 94cm 实测标尺与第一人称展签写作台</strong>
            <div class="btn-row">
              <button type="button" class="btn sm" data-zero="bad">❌ 悬空误测（未对齐0刻度）</button>
              <button type="button" class="btn sm" data-zero="good" aria-pressed="true">✅ 平地站稳对齐 0 刻度</button>
            </div>
          </div>
          <div class="demo-canvas-wrap"><canvas id="ruler-cv"></canvas></div>
          <label for="student-intro-draft" style="display:block;margin-top:10px;font-weight:700;font-size:14px">
            ✍️ 替小布米写一句去隔壁班自我介绍的展签（写完可点下方小布米“读回介绍”）：
          </label>
          <textarea id="student-intro-draft" class="draft-box" rows="2" maxlength="240" placeholder="大家好，我是小布米！我的身高大约是 94 厘米，比同学们的课桌高一截，坐着的时候正好能和大家平视聊天。"></textarea>
          <div class="check-badges" id="intro-checks">
            <span class="check-badge" data-chk="first">① 第一人称（我）</span>
            <span class="check-badge" data-chk="dim">② 说明的量（高/身高）</span>
            <span class="check-badge" data-chk="unit">③ 实测数值＋单位（厘米/cm/米）</span>
            <span class="check-badge" data-chk="ref">④ 熟悉参照物（课桌/同学/平视）</span>
          </div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-fill-sample="1">填入示范句体验点读</button>
          </div>
        </div>
      `;
      const cv = host.querySelector('#ruler-cv');
      const ctx = setupHiDPICanvas(cv, 480, 170);
      let goodZero = true;

      function drawRuler() {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 480, 170);
        // Floor line
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(20, 152); ctx.lineTo(460, 152); ctx.stroke();

        // Ruler ticks (0 to 150cm -> 130px height)
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(46, 18, 26, 134);
        ctx.fillStyle = '#78350f';
        ctx.font = '10px sans-serif';
        [0, 50, 70, 94, 145].forEach(cm => {
          const y = 152 - (cm / 155) * 130;
          ctx.beginPath(); ctx.moveTo(46, y); ctx.lineTo(72, y); ctx.stroke();
          ctx.fillText(cm + 'cm', 76, y + 3);
        });

        // Desk (70cm)
        const deskY = 152 - (70 / 155) * 130;
        ctx.fillStyle = '#c68b59';
        ctx.fillRect(135, deskY, 74, 8);
        ctx.fillRect(143, deskY + 8, 8, 152 - deskY - 8);
        ctx.fillRect(193, deskY + 8, 8, 152 - deskY - 8);
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('标准课桌 70cm', 134, deskY - 6);

        // Bumi (94cm, or lifted +10cm if badZero)
        const offset = goodZero ? 0 : 12;
        const bumiTop = 152 - (94 / 155) * 130 - offset;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.beginPath(); ctx.arc(276, bumiTop + 13, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(264, bumiTop + 26, 24, 34);
        ctx.strokeRect(264, bumiTop + 26, 24, 34);
        ctx.fillRect(267, bumiTop + 60, 6, 152 - offset - (bumiTop + 60));
        ctx.fillRect(279, bumiTop + 60, 6, 152 - offset - (bumiTop + 60));

        // Laser measurement line
        ctx.strokeStyle = goodZero ? '#16a34a' : '#dc2626';
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(112, bumiTop); ctx.lineTo(315, bumiTop); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = goodZero ? '#15803d' : '#dc2626';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(goodZero ? '✓ 实测身高：约 94 厘米' : '✗ 脚底悬空误读 108 厘米！', 228, bumiTop - 6);

        // 5th grader silhouette (145cm)
        const stuTop = 152 - (145 / 155) * 130;
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath(); ctx.arc(398, stuTop + 13, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(386, stuTop + 26, 24, 96);
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '11px sans-serif';
        ctx.fillText('五年级同学 ≈145cm', 352, stuTop - 5);
      }
      drawRuler();

      const input = host.querySelector('#student-intro-draft');
      function updateChecks() {
        const v = input.value;
        const rules = {
          first: /我/.test(v),
          dim: /身高|多高|高约|高是|高\s*\d/.test(v),
          unit: /\d+\s*(厘米|cm|米|毫米)/i.test(v),
          ref: /课桌|桌|同学|小朋友|胸口|肩膀|平视|一米/.test(v)
        };
        host.querySelectorAll('[data-chk]').forEach(el => {
          el.classList.toggle('pass', Boolean(rules[el.dataset.chk]));
        });
      }
      input.addEventListener('input', updateChecks);

      host.addEventListener('click', e => {
        const zb = e.target.closest('[data-zero]');
        if (zb) {
          goodZero = zb.dataset.zero === 'good';
          host.querySelectorAll('[data-zero]').forEach(el => el.setAttribute('aria-pressed', String(el === zb)));
          drawRuler();
        }
        if (e.target.closest('[data-fill-sample]')) {
          input.value = '大家好，我是小布米！我的身高大约是 94 厘米，比大家的课桌高出二十多厘米，走到课桌旁刚好能和坐着的同学平视说话。';
          updateChecks();
          speakText(input.value);
        }
      });
      return null;
    }

    if (kind === 'sun-exit') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🎯 离堂条 4 分制自检对照器</strong>
            <span class="pill demo">点击对比两份真实作答</span>
          </div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-ans="weak">看典型失分卷（只报术语＋跳步因果）</button>
            <button type="button" class="btn sm primary" data-ans="strong">看满分示范卷（有证据＋说清效果＋完整因果链）</button>
          </div>
          <p class="demo-status" role="status" id="exit-msg">写完离堂条先自己核对四件事：①写了哪个特点 ②引用了什么数据/参照物 ③读者因此多明白了什么 ④生活联系有没有中间环节。</p>
        </div>
      `;
      const msg = host.querySelector('#exit-msg');
      host.addEventListener('click', e => {
        const b = e.target.closest('[data-ans]');
        if (!b) return;
        host.querySelectorAll('[data-ans]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        msg.textContent = b.dataset.ans === 'weak'
          ? '⚠️ 2分示例：“太阳很大，用了列数字和作比较；因为有太阳，所以我们有米饭吃。”（痛点：没说清比的是体积，也漏掉了“阳光助水稻生长”的中间环节！）'
          : '🌟 4分示例：“作者用约130万个地球的体积才抵得上1个太阳来作比较，拿熟悉的地球当标尺，让读者直观想象太阳体积有多大；因为有了阳光，水稻才能生长结出稻谷，加工成大米成为人类的食物。”';
      });
      return null;
    }
    return null;
  }

  // ==================== 3. MATH 《观察简单组合体》 3D ORTHOGRAPHIC ENGINE & DEMOS ====================
  function createCubeRenderer(canvas, getMatrix, opts = {}) {
    const logicalW = opts.width || 460;
    const logicalH = opts.height || 235;
    const ctx = setupHiDPICanvas(canvas, logicalW, logicalH);

    // Camera state: yaw=0 faces Front (+z), yaw=-PI/2 faces Left (-x), pitch=PI/2 faces Top (+y)
    const cam = {
      yaw: opts.initialYaw ?? -0.62,
      pitch: opts.initialPitch ?? 0.48,
      targetYaw: opts.initialYaw ?? -0.62,
      targetPitch: opts.initialPitch ?? 0.48,
      xray: Boolean(opts.xray),
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    function project(x, y, z, cx, cy, scale) {
      const cyaw = Math.cos(cam.yaw), syaw = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const rx = x * cyaw - z * syaw;
      const rz = x * syaw + z * cyaw;
      const ry = y * cp - rz * sp;
      const depth = y * sp + rz * cp;
      return { sx: cx + rx * scale, sy: cy - ry * scale, depth };
    }

    function drawSingleModel(matrix, cx, cy, scale, titleLabel, accentTop) {
      const rows = matrix.length;
      const cols = matrix[0].length;
      const halfX = cols / 2;
      const halfZ = rows / 2;

      // Baseplate outline
      const corners = [
        project(-halfX - 0.15, 0, -halfZ - 0.15, cx, cy, scale),
        project(halfX + 0.15, 0, -halfZ - 0.15, cx, cy, scale),
        project(halfX + 0.15, 0, halfZ + 0.15, cx, cy, scale),
        project(-halfX - 0.15, 0, halfZ + 0.15, cx, cy, scale)
      ];
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      corners.forEach((pt, idx) => ctx[idx === 0 ? 'moveTo' : 'lineTo'](pt.sx, pt.sy));
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Spatial orientation labels (smartly adapted to current view)
      const isLeftOrtho = Math.abs(cam.yaw + Math.PI / 2) < 0.15 && Math.abs(cam.pitch) < 0.15;
      const isFrontOrtho = Math.abs(cam.yaw) < 0.15 && Math.abs(cam.pitch) < 0.15;
      if (isLeftOrtho) {
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText('左手=后排          右手=前排 →', cx - 78, cy + 20);
      } else if (isFrontOrtho) {
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText('↑ 正对【前面】平视', cx - 50, cy + 20);
      } else {
        const frontMid = project(0, 0, halfZ + 0.48, cx, cy, scale);
        ctx.fillStyle = '#0f766e';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText('↑ 前面（正对方向）', frontMid.sx - 48, frontMid.sy + 6);

        const leftMid = project(-halfX - 0.55, 0, 0, cx, cy, scale);
        ctx.fillStyle = '#b45309';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('左面 →', leftMid.sx - 22, leftMid.sy + 4);
      }

      // Collect cubes
      const cubes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const h = matrix[r][c];
          for (let lv = 0; lv < h; lv++) {
            const x0 = c - halfX, x1 = x0 + 0.94;
            const y0 = lv, y1 = lv + 0.94;
            const z0 = r - halfZ, z1 = z0 + 0.94;
            const center = project((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, cx, cy, scale);
            cubes.push({ r, c, lv, x0, x1, y0, y1, z0, z1, depth: center.depth });
          }
        }
      }

      // Painter's sort back-to-front
      cubes.sort((a, b) => a.depth - b.depth);

      const facesDef = [
        { pts: c => [[c.x0, c.y1, c.z0], [c.x1, c.y1, c.z0], [c.x1, c.y1, c.z1], [c.x0, c.y1, c.z1]], n: [0, 1, 0], shade: '#34d399', topShade: accentTop || '#fbbf24' },
        { pts: c => [[c.x0, c.y0, c.z1], [c.x1, c.y0, c.z1], [c.x1, c.y1, c.z1], [c.x0, c.y1, c.z1]], n: [0, 0, 1], shade: '#10b981', topShade: '#f59e0b' },
        { pts: c => [[c.x0, c.y0, c.z0], [c.x1, c.y0, c.z0], [c.x1, c.y1, c.z0], [c.x0, c.y1, c.z0]], n: [0, 0, -1], shade: '#059669', topShade: '#d97706' },
        { pts: c => [[c.x0, c.y0, c.z0], [c.x0, c.y0, c.z1], [c.x0, c.y1, c.z1], [c.x0, c.y1, c.z0]], n: [-1, 0, 0], shade: '#0d9488', topShade: '#ea580c' },
        { pts: c => [[c.x1, c.y0, c.z0], [c.x1, c.y0, c.z1], [c.x1, c.y1, c.z1], [c.x1, c.y1, c.z0]], n: [1, 0, 0], shade: '#0f766e', topShade: '#c2410c' }
      ];

      cubes.forEach(cb => {
        const isUpper = cb.lv > 0;
        facesDef.forEach(f => {
          // Back-face culling in camera space
          const cyaw = Math.cos(cam.yaw), syaw = Math.sin(cam.yaw);
          const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
          const nrx = f.n[0] * cyaw - f.n[2] * syaw;
          const nrz = f.n[0] * syaw + f.n[2] * cyaw;
          const nzCam = f.n[1] * sp + nrz * cp;
          if (nzCam <= -0.02) return;

          const p2d = f.pts(cb).map(([px, py, pz]) => project(px, py, pz, cx, cy, scale));
          ctx.save();
          ctx.globalAlpha = cam.xray ? 0.46 : 1;
          ctx.fillStyle = isUpper ? f.topShade : f.shade;
          ctx.strokeStyle = cam.xray ? '#0f172a' : '#064e3b';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          p2d.forEach((pt, idx) => ctx[idx === 0 ? 'moveTo' : 'lineTo'](pt.sx, pt.sy));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      });

      if (titleLabel) {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(titleLabel, cx - 36, 22);
      }
    }

    let raf = 0;
    function loop() {
      cam.yaw += (cam.targetYaw - cam.yaw) * 0.16;
      cam.pitch += (cam.targetPitch - cam.pitch) * 0.16;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, logicalW, logicalH);

      const data = getMatrix();
      if (data.dual) {
        drawSingleModel(data.a, logicalW * 0.27, logicalH * 0.62, 34, '展品 A（上块在前左）', '#f59e0b');
        drawSingleModel(data.b, logicalW * 0.75, logicalH * 0.62, 34, '展品 B（上块移到后左）', '#ec4899');
      } else {
        drawSingleModel(data.single, logicalW * 0.5, logicalH * 0.64, opts.scale || 44, data.label || '', '#f59e0b');
      }

      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', e => {
      cam.dragging = true;
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!cam.dragging) return;
      const dx = e.clientX - cam.lastX;
      const dy = e.clientY - cam.lastY;
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      cam.targetYaw = cam.yaw += dx * 0.012;
      cam.targetPitch = cam.pitch = Math.max(-0.05, Math.min(Math.PI / 2, cam.pitch + dy * 0.012));
    });
    canvas.addEventListener('pointerup', () => { cam.dragging = false; });

    return {
      setView(view) {
        if (view === 'front') { cam.targetYaw = 0; cam.targetPitch = 0; }
        else if (view === 'left') { cam.targetYaw = -Math.PI / 2; cam.targetPitch = 0; }
        else if (view === 'top') { cam.targetYaw = 0; cam.targetPitch = Math.PI / 2; }
        else { cam.targetYaw = -0.62; cam.targetPitch = 0.48; }
      },
      toggleXray() {
        cam.xray = !cam.xray;
        return cam.xray;
      },
      destroy() { cancelAnimationFrame(raf); }
    };
  }

  function renderMathDemo(host, p) {
    const kind = p.demo || 'math-3d-a';
    const modelA = [[1, 0], [2, 1]]; // row 0 = back [back-left=1, back-right=0], row 1 = front [front-left=2, front-right=1]
    const modelB = [[2, 0], [1, 1]]; // top cube moved to back-left
    const modelC = [[1, 2, 0], [1, 1, 1]]; // back row [1,2,0], front row [1,1,1]
    const twoBlock = [[1], [1]]; // 2 blocks front-to-back

    if (kind === 'math-2block' || kind === 'math-3d-a') {
      let currentModel = kind === 'math-2block' && p.twoOnly ? twoBlock : modelA.map(r => [...r]);
      const editable = Boolean(p.editable);

      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🧊 交互式 3D 积木观察台（可拖拽旋转 / 一键正对观察面）</strong>
            <span class="pill demo">支持遮挡半透明透视</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="math-cube-cv"></canvas></div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-cam="iso" aria-pressed="true">🎥 斜视全貌</button>
            <button type="button" class="btn sm" data-cam="front">👀 正对【前面】平视</button>
            <button type="button" class="btn sm" data-cam="left">👈 走到【左面】平视</button>
            <button type="button" class="btn sm" data-cam="top">🦅 飞到【上面】俯视</button>
            <button type="button" class="btn sm" data-xray="1">🔍 遮挡透视：关</button>
          </div>
          ${kind === 'math-2block' ? `
            <div class="demo-controls">
              <button type="button" class="btn sm" data-preset="two">切换：前后排 2 块积木</button>
              <button type="button" class="btn sm" data-preset="a">切换：4 块展品 A</button>
            </div>
          ` : ''}
          ${editable ? `
            <div class="demo-controls">
              <small style="font-weight:700;color:var(--accent-dark)">✋ 点击增减积木层数：</small>
              <button type="button" class="btn sm" data-stack="0,0">后左 (+1)</button>
              <button type="button" class="btn sm" data-stack="0,1">后右 (+1)</button>
              <button type="button" class="btn sm" data-stack="1,0">前左 (+1)</button>
              <button type="button" class="btn sm" data-stack="1,1">前右 (+1)</button>
              <button type="button" class="btn sm" data-reset-a="1">↺ 复原标准展品 A</button>
            </div>
          ` : ''}
          <p class="demo-status" role="status" id="math-3d-msg">用手指或鼠标拖动上方积木自由观察，再点击【前面 / 左面 / 上面】看立体块怎样变成平面方格图！</p>
        </div>
      `;

      const cv = host.querySelector('#math-cube-cv');
      const msg = host.querySelector('#math-3d-msg');
      const totalBlocks = () => currentModel.flat().reduce((a, b) => a + b, 0);
      const viewer = createCubeRenderer(cv, () => ({
        single: currentModel,
        label: `当前共 ${totalBlocks()} 块正方体`
      }));

      host.addEventListener('click', e => {
        const cb = e.target.closest('[data-cam]');
        if (cb) {
          const v = cb.dataset.cam;
          viewer.setView(v);
          host.querySelectorAll('[data-cam]').forEach(el => el.setAttribute('aria-pressed', String(el === cb)));
          msg.textContent = v === 'front'
            ? '👀 正对【前面】平视：视线垂直前面！后排左边那 1 块正好躲在前排下面被挡住了，千万别多画斜棱！'
            : v === 'left'
            ? '👈 站在【左面】面向积木：你的左手对着后排（1层），右手对着前排（最高2层），所以左面图高列在右边！'
            : v === 'top'
            ? '🦅 站到【上面】往下看：纸的下边对齐前面箭头，只看底板哪几格有积木占住，不看叠了几层高！'
            : '🎥 斜视能同时看见三个面，但画平面视图时每次只能固定站在一个方向正对着看。';
        }
        const xb = e.target.closest('[data-xray]');
        if (xb) {
          const on = viewer.toggleXray();
          xb.textContent = '🔍 遮挡透视：' + (on ? '开' : '关');
          xb.setAttribute('aria-pressed', String(on));
          msg.textContent = on
            ? '🔍 已开启半透明透视！现在切到【前面】看看：前排挡住后排重合在同一格里，所以只涂 1 个小方格。'
            : '已恢复实心积木外观。';
        }
        const pb = e.target.closest('[data-preset]');
        if (pb) {
          currentModel = pb.dataset.preset === 'two' ? twoBlock : modelA.map(r => [...r]);
        }
        const sb = e.target.closest('[data-stack]');
        if (sb) {
          const [r, c] = sb.dataset.stack.split(',').map(Number);
          currentModel[r][c] = (currentModel[r][c] + 1) % 4;
        }
        if (e.target.closest('[data-reset-a]')) {
          currentModel = modelA.map(r => [...r]);
        }
      });
      return () => viewer.destroy();
    }

    if (kind === 'math-left-predict') {
      const draftCells = [false, false, false, false];
      const fixCells = [false, false, false, false];
      let penMode = 'draft';
      let verified = false;

      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>✏️ 亮点 1：小布米还没走到左面，先涂格预测！</strong>
            <div class="btn-row">
              <button type="button" class="btn sm" data-pen="draft" aria-pressed="true">✏️ 铅笔预测（换位前）</button>
              <button type="button" class="btn sm" data-pen="fix">🖊️ 红笔订正（换位后）</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center">
            <div>
              <div style="font-size:12.5px;font-weight:700;color:var(--accent-dark);margin-bottom:4px">点格涂出【A 的左面图】</div>
              <div id="pred-grid" style="display:grid;grid-template-columns:repeat(2,44px);gap:4px;padding:8px;background:#f1f5f9;border-radius:10px">
                ${[0, 1, 2, 3].map(i => `
                  <button type="button" data-pcell="${i}" aria-pressed="false"
                    style="width:44px;height:44px;border-radius:6px;border:2px solid #94a3b8;background:#fff;font-weight:800;font-size:12px"
                    title="第${1 + Math.floor(i / 2)}行第${1 + (i % 2)}列"></button>
                `).join('')}
              </div>
              <small style="display:block;margin-top:4px;color:var(--muted);font-size:11.5px">左列=后排 ｜ 右列=前排</small>
            </div>
            <div class="demo-canvas-wrap"><canvas id="left-pred-cv"></canvas></div>
          </div>
          <div class="demo-controls">
            <button type="button" class="btn sm warm" id="verify-left-btn">🎮 遥控小布米走到左脚印验证</button>
            <button type="button" class="btn sm" id="reset-pred-btn">↺ 重置斜视角度</button>
          </div>
          <p class="demo-status" role="status" id="left-pred-msg">先在左边 2×2 方格点出你的预测（很容易把左右画反哦！），涂好后再点【遥控小布米走到左脚印验证】。</p>
        </div>
      `;

      const cv = host.querySelector('#left-pred-cv');
      const msg = host.querySelector('#left-pred-msg');
      const viewer = createCubeRenderer(cv, () => ({ single: modelA, label: '展品 A' }), { width: 320, height: 195, scale: 38 });
      const target = [false, true, true, true]; // 01 / 11

      function paintCells() {
        const activeArr = penMode === 'draft' ? draftCells : fixCells;
        host.querySelectorAll('[data-pcell]').forEach((btn, i) => {
          const on = activeArr[i];
          btn.setAttribute('aria-pressed', String(on));
          btn.style.background = on ? (penMode === 'draft' ? '#166454' : '#dc2626') : '#ffffff';
          btn.style.color = on ? '#fff' : '#475569';
          btn.textContent = draftCells[i] && penMode === 'fix' ? '初' : '';
        });
      }

      host.addEventListener('click', e => {
        const pm = e.target.closest('[data-pen]');
        if (pm) {
          penMode = pm.dataset.pen;
          if (penMode === 'fix' && !fixCells.some(Boolean)) draftCells.forEach((v, idx) => { fixCells[idx] = v; });
          host.querySelectorAll('[data-pen]').forEach(el => el.setAttribute('aria-pressed', String(el === pm)));
          paintCells();
        }
        const cell = e.target.closest('[data-pcell]');
        if (cell) {
          const idx = Number(cell.dataset.pcell);
          const arr = penMode === 'draft' ? draftCells : fixCells;
          arr[idx] = !arr[idx];
          paintCells();
        }
        if (e.target.closest('#verify-left-btn')) {
          verified = true;
          viewer.setView('left');
          const cur = penMode === 'fix' ? fixCells : draftCells;
          const ok = cur.every((v, idx) => v === target[idx]);
          const mirrored = cur[0] && !cur[1] && cur[2] && cur[3];
          msg.textContent = ok
            ? '🎉 完全一致（上行 01，下行 11）！站在左面面向模型，左手是后排（1层），右手是前排（最高2层），高列稳稳落在右边！'
            : mirrored
            ? '💡 抓到经典易错点啦！你涂成了“左高右低（10 / 11）”——站在积木左面面向它，右手边才是前排两层哦！快切【红笔订正】改过来！'
            : '👀 看右边积木已经转到左面平视啦：左列（后排）1 层，右列（前排）2 层。切到【红笔订正】把格子修准吧！';
        }
        if (e.target.closest('#reset-pred-btn')) {
          viewer.setView('iso');
          if (verified) msg.textContent = '已回到斜视角度，对比保留下来的铅笔初稿与红笔订正，把对齐方法讲给同桌听。';
        }
      });
      return () => viewer.destroy();
    }

    if (kind === 'math-ab-detective') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🕵️ 亮点 2：展品 A vs 展品 B 双胞胎同台取证器</strong>
            <span class="pill demo">同步旋转对比两件实物</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="ab-twin-cv"></canvas></div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-ab="iso">🎥 斜视看真实摆法差异</button>
            <button type="button" class="btn sm" data-ab="front">👀 派去【前面】看（相同！）</button>
            <button type="button" class="btn sm" data-ab="top">🦅 派去【上面】看（也相同！）</button>
            <button type="button" class="btn sm warm" data-ab="left">👈 派小布米去【左面】取证（破案！）</button>
          </div>
          <p class="demo-status" role="status" id="ab-msg">A 的上层方块在前左，B 的上层方块移到了后左。如果只看过正面，小布米以为它们完全一样——派它去哪个方向能拿到铁证？</p>
        </div>
      `;
      const cv = host.querySelector('#ab-twin-cv');
      const msg = host.querySelector('#ab-msg');
      const viewer = createCubeRenderer(cv, () => ({ dual: true, a: modelA, b: modelB }), { width: 480, height: 215 });

      host.addEventListener('click', e => {
        const b = e.target.closest('[data-ab]');
        if (!b) return;
        const v = b.dataset.ab;
        viewer.setView(v);
        host.querySelectorAll('[data-ab]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        msg.textContent = v === 'front'
          ? '😮 从【前面】看：A 和 B 都是左列2格、右列1格（10 / 11）！因为前后深度被挡住了，单凭前面图根本分不出！'
          : v === 'top'
          ? '😮 从【上面】俯视：A 和 B 底板占的都是 L 形三格（10 / 11）！俯视图看不出哪一格叠了两层，还是分不出！'
          : v === 'left'
          ? '🎉 破案成功！从【左面】看：A 的高列在右边（前排2层，01/11），B 的高列在左边（后排2层，10/11），一举区分！'
          : '斜视全貌：两件作品都用了 4 块正方体且底板相同，只改变了顶层那 1 块的前后位置。';
      });
      return () => viewer.destroy();
    }

    if (kind === 'math-model-c') {
      const picks = { a: '', b: '', c: '' };
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🏆 6 块新模型 C 三视图配对闯关台</strong>
            <span class="pill demo">前排 1,1,1 层 · 后排 1,2,0 层</span>
          </div>
          <div class="demo-canvas-wrap"><canvas id="model-c-cv"></canvas></div>
          <div class="demo-controls">
            <button type="button" class="btn sm" data-cview="iso">🎥 斜视 C</button>
            <button type="button" class="btn sm" data-cview="front">验证：前面</button>
            <button type="button" class="btn sm" data-cview="left">验证：左面</button>
            <button type="button" class="btn sm" data-cview="top">验证：上面</button>
            <button type="button" class="btn sm" data-cxray="1">🔍 透视后左被挡方块</button>
          </div>
          <div class="demo-controls" style="justify-content:space-between">
            ${[
              ['a', '图甲 (110 / 111)', '上面'],
              ['b', '图乙 (10 / 11)', '左面'],
              ['c', '图丙 (010 / 111)', '前面']
            ].map(([k, label, ans]) => `
              <label style="font-size:13px;font-weight:700;margin:0">
                ${label}：
                <select data-match="${k}" data-ans="${ans}" style="padding:4px 6px;border-radius:6px">
                  <option value="">选方向…</option>
                  <option value="前面">前面</option>
                  <option value="左面">左面</option>
                  <option value="上面">上面</option>
                </select>
              </label>
            `).join('')}
          </div>
          <p class="demo-status" role="status" id="mc-msg">先凭空间想象为甲、乙、丙选出观察方向，再旋转上方 3D 模型 C 逐一验证！</p>
        </div>
      `;
      const cv = host.querySelector('#model-c-cv');
      const msg = host.querySelector('#mc-msg');
      const viewer = createCubeRenderer(cv, () => ({ single: modelC, label: '新模型 C（共 6 块）' }), { width: 470, height: 200, scale: 38 });

      host.addEventListener('change', e => {
        const sel = e.target.closest('[data-match]');
        if (!sel) return;
        picks[sel.dataset.match] = sel.value;
        if (picks.a && picks.b && picks.c) {
          const allOk = picks.a === '上面' && picks.b === '左面' && picks.c === '前面';
          msg.textContent = allOk
            ? '🌟 三张视图全部配对正确！站在前面看时，后左那 1 块被前左挡住，而后排中间第 2 层高出前排，所以正中间突出一格！'
            : '🤔 有一张配反啦：提示——只有【左面】看前后两排才是 2 列宽（图乙），再对比【上面】和【前面】左上格的区别！';
        }
      });
      host.addEventListener('click', e => {
        const vb = e.target.closest('[data-cview]');
        if (vb) viewer.setView(vb.dataset.cview);
        if (e.target.closest('[data-cxray]')) viewer.toggleXray();
      });
      return () => viewer.destroy();
    }
    return null;
  }

  // ==================== 4. ENGLISH 《My feelings》 INTERACTIVE DEMOS ====================
  function renderEnglishDemo(host, p, speakText) {
    const kind = p.demo;

    if (kind === 'eng-feelings') {
      const moods = {
        worried: { emoji: '😟', word: 'worried', clue: 'Frowning, looking at Monday’s deadline, holding an unfinished plan.', line: 'You look worried. What’s the matter?' },
        sad: { emoji: '😢', word: 'sad', clue: 'Looking down quietly, eyes glistening after losing a favourite ruler.', line: 'You look sad. What happened?' },
        tired: { emoji: '😴', word: 'tired', clue: 'Putting down the pencil, resting chin on hand after cleaning up.', line: 'Are you tired? Let’s take a short break.' },
        happy: { emoji: '😊', word: 'happy', clue: 'Smiling brightly! Teammates agreed to finish the project together.', line: 'You look happy today! Great teamwork!' }
      };
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🎭 课堂微表情与肢体线索观察台 (Notice → Ask)</strong>
            <span class="pill demo">点击情绪卡听地道关怀问句</span>
          </div>
          <div id="mood-card-stage" style="display:grid;grid-template-columns:110px 1fr;gap:14px;align-items:center;padding:12px;background:#f5f3ff;border-radius:12px">
            <div id="mood-face" style="font-size:64px;text-align:center;line-height:1.1">😟</div>
            <div>
              <div style="font-size:20px;font-weight:800;color:#4c3e8a" id="mood-title" lang="en">worried</div>
              <p style="margin:4px 0;font-size:14px;color:#334155" id="mood-clue" lang="en">${moods.worried.clue}</p>
              <p style="margin:6px 0 0;font-weight:700;color:#6d28d9" id="mood-ask" lang="en">💬 “${moods.worried.line}”</p>
            </div>
          </div>
          <div class="demo-controls">
            ${Object.entries(moods).map(([k, v], i) => `
              <button type="button" class="btn sm" data-mood="${k}" aria-pressed="${i === 0}">${v.emoji} ${v.word}</button>
            `).join('')}
          </div>
          <p class="demo-status" role="status">观察表情只是第一步！真正的原因不能靠猜，要用温和的语气问一句 “What’s the matter?” 听伙伴亲口说出来。</p>
        </div>
      `;
      host.addEventListener('click', e => {
        const b = e.target.closest('[data-mood]');
        if (!b) return;
        const m = moods[b.dataset.mood];
        host.querySelectorAll('[data-mood]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
        host.querySelector('#mood-face').textContent = m.emoji;
        host.querySelector('#mood-title').textContent = m.word;
        host.querySelector('#mood-clue').textContent = m.clue;
        host.querySelector('#mood-ask').textContent = '💬 “' + m.line + '”';
        speakText(m.line);
      });
      return null;
    }

    if (kind === 'eng-story') {
      let muteRole = 'none';
      const lines = [
        { who: 'Narrator', zh: '背景：校园项目周一就要交了', en: 'John and Mike have one school project due on Monday.' },
        { who: 'John', zh: 'John 的计划：去儿童活动中心', en: 'I would like to visit the children’s centre.' },
        { who: 'Mike', zh: 'Mike 很发愁：两人想法还没统一', en: 'You look worried, Mike. What’s the matter? — I want to clean up the park, and we must finish on Monday!' },
        { who: 'Chen Jie', zh: 'Chen Jie 的好主意：先做一件，再一起做另一件！', en: 'Don’t worry! Let’s finish one first and then do the other together!' }
      ];
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🎬 Part A Let’s talk 分角色点读与配音跟读剧场</strong>
            <div class="btn-row">
              <button type="button" class="btn sm" data-mute="none" aria-pressed="true">🔊 全员原声</button>
              <button type="button" class="btn sm" data-mute="Mike">🎤 静音 Mike 我来演</button>
              <button type="button" class="btn sm" data-mute="Chen Jie">🎤 静音 Chen Jie 我来帮</button>
            </div>
          </div>
          <div style="display:grid;gap:7px" id="story-lines">
            ${lines.map((l, idx) => `
              <button type="button" data-sline="${idx}"
                style="text-align:left;padding:9px 12px;border-radius:10px;border:1px solid #d8b4fe;background:#faf5ff;display:flex;justify-content:space-between;align-items:center;gap:10px">
                <span><strong style="color:#5b21b6">${esc(l.who)}:</strong> <span lang="en">${esc(l.en)}</span><br><small style="color:#64748b">${esc(l.zh)}</small></span>
                <span class="pill">🔊 点读</span>
              </button>
            `).join('')}
          </div>
          <p class="demo-status" role="status" id="story-msg">点击任意台词条听发音模仿语气；切换【静音角色】可进行课堂师生分角色配音！</p>
        </div>
      `;
      const msg = host.querySelector('#story-msg');
      host.addEventListener('click', e => {
        const mb = e.target.closest('[data-mute]');
        if (mb) {
          muteRole = mb.dataset.mute;
          host.querySelectorAll('[data-mute]').forEach(el => el.setAttribute('aria-pressed', String(el === mb)));
          msg.textContent = muteRole === 'none'
            ? '已开启全员原声点读模式。'
            : `🎤 已静音 ${muteRole}！轮到该角色台词时请同学开口配音，注意模仿担心的语气与热心建议的语调。`;
        }
        const lb = e.target.closest('[data-sline]');
        if (lb) {
          const item = lines[Number(lb.dataset.sline)];
          if (item.who === muteRole) {
            msg.textContent = `🎤 轮到你演 ${item.who} 啦！请大声读出：“${item.en}”`;
          } else {
            msg.textContent = `🔊 正在朗读 ${item.who}：“${item.en}”`;
            speakText(item.en);
          }
        }
      });
      return null;
    }

    if (kind === 'eng-spinner' || kind === 'eng-mismatch') {
      if (kind === 'eng-mismatch') {
        host.innerHTML = `
          <div class="demo-panel">
            <div class="demo-head">
              <strong>📚 听因选建议：为什么递一支笔帮不了抱书的 Ben？</strong>
              <span class="pill demo">点击两句回应看动画结果</span>
            </div>
            <div id="ben-scene" style="padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;text-align:center">
              <div style="font-size:44px" id="ben-art">🧒📚📚📚💦</div>
              <p style="margin:6px 0;font-weight:700" lang="en">Ben: “I can’t carry all these heavy books!”</p>
            </div>
            <div class="demo-controls">
              <button type="button" class="btn sm" data-offer="pen" lang="en">Offer A: “You can use my pen.” 🖊️</button>
              <button type="button" class="btn sm primary" data-offer="carry" lang="en">Offer B: “Let’s carry them together!” 🤝</button>
            </div>
            <p class="demo-status" role="status" id="ben-msg">圈出关键词 “carry” 和 “books”，试试两句英语建议分别会发生什么！</p>
          </div>
        `;
        const art = host.querySelector('#ben-art');
        const msg = host.querySelector('#ben-msg');
        host.addEventListener('click', e => {
          const b = e.target.closest('[data-offer]');
          if (!b) return;
          host.querySelectorAll('[data-offer]').forEach(el => el.setAttribute('aria-pressed', String(el === b)));
          if (b.dataset.offer === 'pen') {
            art.textContent = '🧒📚📚📚 ❓🖊️';
            msg.textContent = '😂 帮倒忙啦！Ben 两只手都抱着厚书，递一支笔根本接不住——好心建议必须对准对方真正的困难！';
            speakText('You can use my pen. Oh wait, your hands are full of books!');
          } else {
            art.textContent = '🧒📚 🤝 📚👧✨';
            msg.textContent = '✅ 对症下药！听到 “can’t carry books”，回应 “Let’s carry them together!” 一人抱一半，难题迎刃而解！';
            speakText('Let’s carry them together! Thank you so much!');
          }
        });
        return null;
      }

      const items = [
        { name: 'ruler 📏', prob: 'I’ve lost my ruler.', help1: 'You can use mine.', help2: 'Let’s look for it under the desk.' },
        { name: 'picture 🎨', prob: 'I can’t finish this picture.', help1: 'Let’s draw it together.', help2: 'Why not colour the sky together?' },
        { name: 'word card 🔤', prob: 'I can’t read this long word.', help1: 'Let’s ask the teacher together.', help2: 'I can read it slowly with you.' },
        { name: 'scissors ✂️', prob: 'I forgot my scissors today.', help1: 'We can share my scissors.', help2: 'You can use mine first.' }
      ];
      let idx = 0;
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🔄 同桌三轮交际情境转盘 (Ask → Listen → Offer)</strong>
            <span class="pill demo">点击切换课堂物品练口语</span>
          </div>
          <div class="demo-controls">
            ${items.map((it, i) => `
              <button type="button" class="btn sm" data-item="${i}" aria-pressed="${i === 0}">${it.name}</button>
            `).join('')}
          </div>
          <div id="spin-script" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe" lang="en"></div>
          <div class="demo-controls">
            <button type="button" class="btn sm primary" id="play-spin-btn">🔊 朗读本组三轮对话</button>
          </div>
        </div>
      `;
      const box = host.querySelector('#spin-script');
      function updateSpin() {
        const it = items[idx];
        box.innerHTML = `
          <p style="margin:4px 0"><strong>A (Ask):</strong> You look worried. What’s the matter?</p>
          <p style="margin:4px 0"><strong>B (Reason):</strong> ${esc(it.prob)}</p>
          <p style="margin:4px 0;color:#5b21b6"><strong>A (Offer 1):</strong> ${esc(it.help1)} <small style="color:#64748b">/ Offer 2: ${esc(it.help2)}</small></p>
        `;
      }
      updateSpin();
      host.addEventListener('click', e => {
        const ib = e.target.closest('[data-item]');
        if (ib) {
          idx = Number(ib.dataset.item);
          host.querySelectorAll('[data-item]').forEach(el => el.setAttribute('aria-pressed', String(el === ib)));
          updateSpin();
        }
        if (e.target.closest('#play-spin-btn')) {
          const it = items[idx];
          speakText(`What's the matter? ${it.prob} ${it.help1}`);
        }
      });
      return null;
    }

    if (kind === 'eng-shy-door') {
      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>💜 亮点 1：新交换生 Bumi 进组 · SHY 学生三级零压力开口阶梯</strong>
            <span class="pill shy">指卡 · 合问 · 单问同等接纳</span>
          </div>
          <div class="grid-3" style="margin-top:6px">
            <button type="button" class="card" data-shy-step="1" style="text-align:left;border-top:4px solid #8b5cf6">
              <span class="pill shy">阶梯 1 · 零门槛</span>
              <h3>👆 手指问句卡</h3>
              <p>害羞同学只需指一下屏幕上的 <b>What’s the matter?</b>，同桌帮读或直接点亮问答。</p>
            </button>
            <button type="button" class="card" data-shy-step="2" style="text-align:left;border-top:4px solid #6366f1">
              <span class="pill">阶梯 2 · 低焦虑</span>
              <h3>👥 同桌齐声合问</h3>
              <p>两人并肩对着 94cm 平视的小布米轻声齐读：<b>“What’s the matter, Bumi?”</b></p>
            </button>
            <button type="button" class="card" data-shy-step="3" style="text-align:left;border-top:4px solid #10b981">
              <span class="pill">阶梯 3 · 自信开口</span>
              <h3>🌟 独立询问＋邀请</h3>
              <p>听懂 <b>“I can’t find my team.”</b> 后，主动伸手邀请：<b>“Come and sit with us!”</b></p>
            </button>
          </div>
          <p class="demo-status" role="status" id="shy-step-msg">留足 5 秒安静等待时间！学生任选上面一种方式参与，都能解锁小布米的烦恼原因并收获握手致谢。</p>
        </div>
      `;
      const msg = host.querySelector('#shy-step-msg');
      host.addEventListener('click', e => {
        const card = e.target.closest('[data-shy-step]');
        if (!card) return;
        const lv = card.dataset.shyStep;
        if (lv === '1') {
          msg.textContent = '👆 同学指出了问句卡 “What’s the matter?”！小布米歪头回答：“I can’t find my team.”';
          speakText("What's the matter? I can't find my team.");
        } else if (lv === '2') {
          msg.textContent = '👥 同桌合问成功！听到 “I can’t find my team.”，快一起邀请它：“Come and sit with us!”';
          speakText("I can't find my team.");
        } else {
          msg.textContent = '🌟 太棒了！邀请对路，小布米开心回应：“Thank you. I can sit with your team!”（可点下方握手致谢）';
          speakText('Thank you. I can sit with your team.');
        }
      });
      return null;
    }

    if (kind === 'eng-poster-cards') {
      const roundMode = p.posterRound || 'both'; // 'prep' | 'r1' | 'r2' | 'pair'
      let flipped1 = false;
      let flipped2 = false;
      let posterState = 'blank';

      host.innerHTML = `
        <div class="demo-panel">
          <div class="demo-head">
            <strong>🎴 亮点 2：同样一句 “I’m worried about our poster”，翻开暗卡听原因！</strong>
            <span class="pill demo">先问 What’s the matter? 再翻牌</span>
          </div>
          <div class="flip-deck">
            <div class="mystery-card" id="mcard-1">
              <span class="pill">Artist Card #1</span>
              <p style="font-weight:700;margin:6px 0" lang="en">Opening: “I’m worried about our poster.”</p>
              <div id="mcard-1-secret" style="padding:8px 10px;border-radius:8px;background:#fff;margin:6px 0;font-size:14px">
                🔒 <i>暗卡未翻开：请先用英语询问缘由！</i>
              </div>
              <div class="btn-row">
                <button type="button" class="btn sm primary" data-flip="1">❓ 已问缘由 · 翻开暗卡 1</button>
                <button type="button" class="btn sm" data-try="1-pen" lang="en">Offer: “Use my green pen.”</button>
              </div>
            </div>
            <div class="mystery-card" id="mcard-2">
              <span class="pill warm">Artist Card #2</span>
              <p style="font-weight:700;margin:6px 0" lang="en">Opening: “I’m worried about our poster, too.”</p>
              <div id="mcard-2-secret" style="padding:8px 10px;border-radius:8px;background:#fff;margin:6px 0;font-size:14px">
                🔒 <i>暗卡未翻开：第二轮原因和刚才一样吗？</i>
              </div>
              <div class="btn-row">
                <button type="button" class="btn sm primary" data-flip="2">❓ 已问缘由 · 翻开暗卡 2</button>
                <button type="button" class="btn sm" data-try="2-pen" lang="en">还递绿笔？</button>
                <button type="button" class="btn sm warm" data-try="2-both" lang="en">Offer: “Draw birds in the trees!”</button>
              </div>
            </div>
          </div>
          <div id="poster-preview" style="margin-top:8px;padding:10px 14px;border-radius:10px;background:#ecfdf5;border:1px solid #86efac;text-align:center;font-weight:700">
            🖼️ 班级海报画板：<span id="poster-art">⬜ 待完成海报（听清原因才能帮对忙！）</span>
          </div>
          <p class="demo-status" role="status" id="poster-msg">
            ${roundMode === 'pair'
              ? '双人迁移练习：背对背各抽一张烦恼暗卡，先问 What’s the matter? 听清关键词再给建议！'
              : '两轮开场白一模一样！不问清楚就盲目递绿笔，第二轮就会闹笑话——点翻牌按钮现场验证。'}
          </p>
        </div>
      `;

      const msg = host.querySelector('#poster-msg');
      const art = host.querySelector('#poster-art');

      host.addEventListener('click', e => {
        const fb = e.target.closest('[data-flip]');
        if (fb) {
          if (fb.dataset.flip === '1') {
            flipped1 = true;
            host.querySelector('#mcard-1').classList.add('revealed');
            host.querySelector('#mcard-1-secret').innerHTML = '🖍️ <strong lang="en">“My green pen is dry. I need green for the trees.”</strong>（绿彩笔干了！）';
            speakText('My green pen is dry. I need green for the trees.');
            msg.textContent = '👂 第一轮关键词：green pen is dry！现在想想什么建议能真正帮上忙？';
          } else {
            flipped2 = true;
            host.querySelector('#mcard-2').classList.add('revealed');
            host.querySelector('#mcard-2-secret').innerHTML = '🌲🐦 <strong lang="en">“I want trees. My friend wants birds. We have only one poster.”</strong>（意见分歧！）';
            speakText('I want trees. My friend wants birds. We have only one poster.');
            msg.textContent = '👂 第二轮关键词变了：trees vs birds on ONE poster！这回递绿笔还管用吗？';
          }
        }
        const tb = e.target.closest('[data-try]');
        if (tb) {
          const act = tb.dataset.try;
          if (act === '1-pen') {
            if (!flipped1) { msg.textContent = '⚠️ 还没问 What’s the matter? 翻开暗卡呢，不能未卜先知抢答哦！'; return; }
            posterState = 'trees';
            art.textContent = '🌲🌲🌲 绿树成荫！（Thank you! Now I can finish the trees.）';
            msg.textContent = '✅ 第一轮对症下药！缺绿笔 → 借绿笔（You can use my green pen），海报上的大树画好啦！';
            speakText('Thank you. Now I can finish the trees.');
          } else if (act === '2-pen') {
            if (!flipped2) { msg.textContent = '⚠️ 请先向第二位搭档提问并翻开暗卡 2！'; return; }
            msg.textContent = '😂 小布米歪头困惑：“我有彩笔呀！我们是争论画树还是画鸟，递笔解决不了分歧哦！”请换一句建议！';
          } else if (act === '2-both') {
            if (!flipped2) { msg.textContent = '⚠️ 请先向第二位搭档提问并翻开暗卡 2！'; return; }
            posterState = 'both';
            art.textContent = '🌲🐦🌲🐦 树上有小鸟！一张海报完美装下两个人的创意！';
            msg.textContent = '🌟 精彩合作建议！“Let’s draw birds in the trees!” 既保留了树又画上了鸟，真正听懂了伙伴的难处！';
            speakText('Great! Trees and birds can go on one poster.');
          }
        }
      });
      return null;
    }

    return null;
  }

  // ==================== 5. PUBLIC ENTRY ====================
  window.mountLessonInteractive = function mountLessonInteractive(demoHost, bumiHost, pageData, lesson, speakText) {
    stopActiveDemo();
    const cleanups = [];

    if (demoHost && pageData.demo) {
      let fn = null;
      if (lesson.id === 'chinese') fn = renderChineseDemo(demoHost, pageData, speakText);
      else if (lesson.id === 'math') fn = renderMathDemo(demoHost, pageData, speakText);
      else if (lesson.id === 'english') fn = renderEnglishDemo(demoHost, pageData, speakText);
      if (fn) cleanups.push(fn);
    }

    if (bumiHost && pageData.robot) {
      const bFn = mountBumiDock(bumiHost, pageData, lesson, speakText);
      if (bFn) cleanups.push(bFn);
    }

    activeCleanup = () => cleanups.forEach(c => c());
  };
})();
