// 真实感 Three.js 3D 教室遥控仿真（含黑板、智慧大屏动态画面、课桌椅、含 SHY 学生的 3D 人物、持遥控器教师与双足行走小布米 + 2D 画布兜底）
(() => {
  'use strict';

  function drawSmartboardSlide(ctx, w, h, mode, robotX, robotZ, highlightKey, tick) {
    ctx.clearRect(0, 0, w, h);
    if (mode === 'english') {
      // Colorful visual 3D-style English town map — pure graphics, zero text clutter
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#cfeefb');
      grad.addColorStop(1, '#dff5d8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Crossroads streets
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(w * 0.43, 0, w * 0.14, h);
      ctx.fillRect(0, h * 0.42, w, h * 0.16);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 14]);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h);
      ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      // Four visual landmark buildings matching desk quadrants
      const drawHouse = (bx, by, roofColor, wallColor, kind, active) => {
        if (active) {
          ctx.save();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(bx, by + 6, 62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = wallColor;
        ctx.fillRect(bx - 42, by - 12, 84, 52);
        ctx.fillStyle = roofColor;
        ctx.beginPath();
        ctx.moveTo(bx - 52, by - 12);
        ctx.lineTo(bx, by - 48);
        ctx.lineTo(bx + 52, by - 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        if (kind === 'book') {
          ctx.fillRect(bx - 16, by + 2, 14, 20);
          ctx.fillRect(bx + 2, by + 2, 14, 20);
        } else if (kind === 'cross') {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(bx - 6, by - 2, 12, 28);
          ctx.fillRect(bx - 14, by + 6, 28, 12);
        } else if (kind === 'tree') {
          ctx.fillStyle = '#16a34a';
          ctx.beginPath();
          ctx.arc(bx, by + 6, 20, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'mail') {
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(bx - 18, by + 2, 36, 22);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx - 16, by + 4); ctx.lineTo(bx, by + 16); ctx.lineTo(bx + 16, by + 4);
          ctx.stroke();
        }
      };

      drawHouse(w * 0.22, h * 0.24, '#2563eb', '#eff6ff', 'book', highlightKey === 'lib');
      drawHouse(w * 0.78, h * 0.24, '#dc2626', '#fef2f2', 'cross', highlightKey === 'hosp');
      drawHouse(w * 0.22, h * 0.76, '#16a34a', '#f0fdf4', 'tree', highlightKey === 'shy');
      drawHouse(w * 0.78, h * 0.76, '#d97706', '#fffbeb', 'mail', highlightKey === 'post');

      // Cute flying saucer icon in top-right when near shy student
      const ufoY = h * 0.16 + Math.sin(tick * 3) * 5;
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, ufoY, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.arc(w * 0.5, ufoY - 6, 16, Math.PI, 0);
      ctx.fill();
    } else if (mode === 'chinese') {
      // Ink-and-wash Lushan mountain & cascading waterfall scroll
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f5f0e1');
      grad.addColorStop(1, '#e4dcc9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Warm red sun/seal circle
      ctx.fillStyle = '#c84b31';
      ctx.beginPath();
      ctx.arc(w * 0.76, h * 0.22, 26, 0, Math.PI * 2);
      ctx.fill();

      // Distant misty ink mountains
      const drawPeak = (px, py, pw, ph, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(px - pw, h);
        ctx.quadraticCurveTo(px - pw * 0.35, py, px, py);
        ctx.quadraticCurveTo(px + pw * 0.35, py, px + pw, h);
        ctx.closePath();
        ctx.fill();
      };
      drawPeak(w * 0.72, h * 0.34, 210, h, 'rgba(92, 107, 102, 0.35)');
      drawPeak(w * 0.28, h * 0.18, 220, h, '#3d4f49');
      drawPeak(w * 0.48, h * 0.28, 180, h, '#4f635c');

      // Animated white cascading waterfall
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.33, h * 0.24, 34, h * 0.72);
      ctx.fillStyle = '#bae6fd';
      for (let i = 0; i < 6; i++) {
        const wy = ((tick * 90 + i * 45) % (h * 0.68)) + h * 0.25;
        ctx.fillRect(w * 0.34 + (i % 2) * 14, wy, 6, 24);
      }
      // Mist clouds at base
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(w * 0.26 + i * 38 + Math.sin(tick * 1.5 + i) * 6, h * 0.9, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Math mode: visual 4x4 grid maze + obstacle cones + star + live Bumi dot
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      const gx = w * 0.28, gy = h * 0.1, cell = Math.min(w * 0.11, h * 0.2);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#e2e8f0' : '#f1f5f9';
          ctx.fillRect(gx + c * cell, gy + r * cell, cell - 3, cell - 3);
        }
      }
      // Cones on grid (matching 3D floor cones)
      const drawCone = (c, r) => {
        const cx = gx + (c + 0.5) * cell, cy = gy + (r + 0.5) * cell;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 16);
        ctx.lineTo(cx, cy - 18);
        ctx.lineTo(cx + 16, cy + 16);
        ctx.closePath();
        ctx.fill();
      };
      drawCone(1, 1);
      drawCone(2, 2);

      // Gold star goal at (3, 0)
      const sx = gx + 3.5 * cell, sy = gy + 0.5 * cell;
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 20 : 9;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();

      // Visual arrow blocks on left side (no words, pure symbols)
      const drawArrowBlock = (by, color, turn) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(w * 0.06, by, w * 0.16, 48, 10) : ctx.fillRect(w * 0.06, by, w * 0.16, 48);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        if (!turn) {
          ctx.moveTo(w * 0.1, by + 24); ctx.lineTo(w * 0.18, by + 24);
          ctx.lineTo(w * 0.16, by + 15);
        } else {
          ctx.arc(w * 0.14, by + 25, 12, Math.PI, Math.PI * 0.15);
        }
        ctx.stroke();
      };
      drawArrowBlock(h * 0.22, '#2563eb', false);
      drawArrowBlock(h * 0.48, '#0ea5e9', true);

      // Live synced Bumi marker on smartboard map
      const mx = gx + ((robotX + 1.5) / 3.0) * (cell * 4);
      const my = gy + ((robotZ + 2.2) / 4.4) * (cell * 4);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(Math.max(gx + 10, Math.min(gx + cell * 4 - 10, mx)), Math.max(gy + 10, Math.min(gy + cell * 4 - 10, my)), 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fallback 2D visual classroom if WebGL / Three.js cannot initialize
  function mount2DFallback(stageEl, state) {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    canvas.className = 'sim-canvas';
    stageEl.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let paused = false;
    function frame(ts) {
      if (paused) return;
      const t = ts * 0.001;
      ctx.fillStyle = '#d9b88c';
      ctx.fillRect(0, 0, 960, 540);
      ctx.strokeStyle = 'rgba(120,78,38,0.18)';
      for (let x = 0; x < 960; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 540); ctx.stroke();
      }
      ctx.fillStyle = '#ece6d8';
      ctx.fillRect(0, 0, 960, 96);
      ctx.fillStyle = '#24523b';
      ctx.fillRect(140, 12, 680, 74);
      const slideCanvas = document.createElement('canvas');
      slideCanvas.width = 260; slideCanvas.height = 70;
      drawSmartboardSlide(slideCanvas.getContext('2d'), 260, 70, state.mode, state.rx, state.rz, state.nearKey, t);
      ctx.drawImage(slideCanvas, 350, 14);
      const cols = [190, 350, 610, 770], rows = [230, 390];
      rows.forEach((ry, ri) => cols.forEach((cx, ci) => {
        ctx.fillStyle = '#b77946';
        ctx.fillRect(cx - 52, ry - 26, 104, 52);
        const isShy = ri === 1 && ci === 1;
        ctx.fillStyle = isShy ? '#8b5cf6' : '#3b82f6';
        ctx.beginPath(); ctx.arc(cx, ry + 36, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#292524';
        ctx.beginPath(); ctx.arc(cx, ry + 34, 15, 0, Math.PI * 2); ctx.fill();
      }));
      ctx.fillStyle = '#b47b48';
      ctx.beginPath(); ctx.arc(900, 210, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillRect(872, 205, 16, 8);
      const bx = 480 + state.rx * 95, by = 290 + state.rz * 75;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-state.ry);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-11, -14, 22, 7);
      ctx.restore();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      pause() {
        paused = true;
        cancelAnimationFrame(raf);
      },
      resume() {
        if (!paused) return;
        paused = false;
        raf = requestAnimationFrame(frame);
      },
      dispose() {
        paused = true;
        cancelAnimationFrame(raf);
      }
    };
  }

  window.mountClassroomSimulator = function mountClassroomSimulator(container, initialMode = 'english') {
    const state = {
      mode: initialMode,
      rx: 0,
      rz: 2.15,
      ry: Math.PI, // facing -Z (toward smartboard & students)
      targetX: null,
      targetZ: null,
      keys: { up: false, down: false, left: false, right: false },
      stepPulse: 0,
      stepDir: 0,
      turnPulse: 0,
      turnDir: 0,
      pose: '',
      poseTimer: 0,
      remoteFlash: 0,
      nearKey: ''
    };

    container.innerHTML = `
      <div class="sim3d-wrap">
        <div class="sim3d-topbar">
          <div class="sim3d-modes" role="group" aria-label="切换课堂实景">
            <button type="button" data-sim-mode="english" aria-pressed="${initialMode === 'english'}" title="英语小镇与外星交换生">👽 英语课</button>
            <button type="button" data-sim-mode="chinese" aria-pressed="${initialMode === 'chinese'}" title="李白面具与山水古诗">📜 语文课</button>
            <button type="button" data-sim-mode="math" aria-pressed="${initialMode === 'math'}" title="地砖迷宫与路障绕行">📐 数学课</button>
          </div>
          <div class="sim3d-cams" role="group" aria-label="切换观察视角">
            <button type="button" data-sim-cam="overview" aria-pressed="true">🎥 全景视角</button>
            <button type="button" data-sim-cam="follow" aria-pressed="false">🤖 跟拍小布米</button>
          </div>
        </div>
        <div class="sim3d-stage" id="sim3d-stage" aria-label="3D 教室互动仿真画面（可拖拽旋转视角，点击地面或按方向键操控小布米行走）">
          <div class="mi-remote" role="group" aria-label="小米蓝牙遥控器">
            <div class="mi-led" id="mi-led"></div>
            <div class="mi-ring">
              <button type="button" class="mi-up" data-rc-dir="up" aria-label="前进">▲</button>
              <button type="button" class="mi-left" data-rc-dir="left" aria-label="左转">◀</button>
              <button type="button" class="mi-ok" data-rc-pose="wave" aria-label="挥手打招呼">●</button>
              <button type="button" class="mi-right" data-rc-dir="right" aria-label="右转">▶</button>
              <button type="button" class="mi-down" data-rc-dir="down" aria-label="后退">▼</button>
            </div>
            <div class="mi-subbtns">
              <button type="button" data-rc-pose="tilt" title="歪头示弱请教">🤔</button>
              <button type="button" data-rc-pose="dance" title="庆祝跳舞">🎉</button>
              <button type="button" data-rc-pose="reset" title="回到教室后方起点">↺</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const stageEl = container.querySelector('#sim3d-stage');
    const ledEl = container.querySelector('#mi-led');
    let camMode = 'overview';

    function flashRemote() {
      state.remoteFlash = 0.35;
      ledEl?.classList.add('on');
      setTimeout(() => ledEl?.classList.remove('on'), 220);
    }

    // Wire physical Xiaomi remote buttons (both press-and-hold AND click pulse!)
    container.querySelectorAll('[data-rc-dir]').forEach(btn => {
      const dir = btn.dataset.rcDir;
      const start = e => {
        e.preventDefault();
        state.targetX = state.targetZ = null;
        state.keys[dir] = true;
        if (dir === 'up' || dir === 'down') {
          state.stepPulse = Math.max(state.stepPulse, 0.31);
          state.stepDir = dir === 'up' ? 1 : -1;
        } else {
          state.turnPulse = Math.max(state.turnPulse, 0.32);
          state.turnDir = dir === 'left' ? 1 : -1;
        }
        flashRemote();
      };
      const stop = () => { state.keys[dir] = false; };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('click', e => {
        if (e.detail === 0) {
          start(e);
          stop();
        }
      });
    });

    container.querySelectorAll('[data-rc-pose]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.rcPose;
        flashRemote();
        if (p === 'reset') {
          state.rx = 0; state.rz = 2.15; state.ry = Math.PI;
          state.targetX = state.targetZ = null;
          state.pose = ''; state.poseTimer = 0;
        } else {
          state.pose = p;
          state.poseTimer = p === 'dance' ? 3.2 : 2.2;
        }
      });
    });

    const onKeyDown = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea,select')) return;
      const map = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
      const dir = map[e.code];
      if (!dir) return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      e.preventDefault();
      state.targetX = state.targetZ = null;
      state.keys[dir] = true;
      flashRemote();
    };
    const onKeyUp = e => {
      const map = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
      if (map[e.code]) state.keys[map[e.code]] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let simCtrl = null;
    const T = window.THREE;
    let glOk = false;
    if (T) {
      try {
        const testCanvas = document.createElement('canvas');
        glOk = Boolean(testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'));
      } catch { glOk = false; }
    }

    let syncSceneMode = () => {};

    if (!T || !glOk) {
      simCtrl = mount2DFallback(stageEl, state);
    } else {
      // ==================== REAL THREE.JS 3D CLASSROOM ====================
      const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.domElement.className = 'sim-canvas';
      stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

      const scene = new T.Scene();
      scene.background = new T.Color(0xe8eef2);

      const camera = new T.PerspectiveCamera(40, 16 / 9, 0.1, 60);
      camera.position.set(0, 5.2, 6.9);

      const controls = T.OrbitControls ? new T.OrbitControls(camera, renderer.domElement) : null;
      if (controls) {
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.target.set(0, 0.85, -0.3);
        controls.minDistance = 2.8;
        controls.maxDistance = 12.5;
        controls.maxPolarAngle = Math.PI * 0.46;
        controls.minAzimuthAngle = -Math.PI * 0.48;
        controls.maxAzimuthAngle = Math.PI * 0.48;
      }

      // Warm daylight classroom illumination
      scene.add(new T.HemisphereLight(0xfffaf0, 0x9c8c76, 0.78));
      const sun = new T.DirectionalLight(0xfff3dc, 0.72);
      sun.position.set(-5.5, 8.5, 4.5);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6, bottom: -6, near: 1, far: 22 });
      scene.add(sun);

      const matCache = new Map();
      const mat = (hex, rough = 0.75, metal = 0.04) => {
        const key = `${hex}-${rough}-${metal}`;
        if (!matCache.has(key)) matCache.set(key, new T.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal }));
        return matCache.get(key);
      };
      const boxGeo = new T.BoxGeometry(1, 1, 1);
      const cylGeo = new T.CylinderGeometry(1, 1, 1, 18);
      const sphGeo = new T.SphereGeometry(1, 20, 16);

      const addMesh = (parent, geo, color, x, y, z, sx, sy, sz, cast = true) => {
        const m = new T.Mesh(geo, mat(color));
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.castShadow = cast;
        m.receiveShadow = true;
        parent.add(m);
        return m;
      };
      const addBox = (p, c, x, y, z, w, h, d, cast = true) => addMesh(p, boxGeo, c, x, y, z, w, h, d, cast);
      const addCyl = (p, c, x, y, z, r, h, cast = true) => addMesh(p, cylGeo, c, x, y, z, r, h, r, cast);
      const addSph = (p, c, x, y, z, rx, ry, rz, cast = true) => addMesh(p, sphGeo, c, x, y, z, rx, ry, rz, cast);

      // 1. Classroom Floor, Baseboards, Front Wall, Right Door Wall & Sunlit Window Wall
      const floor = addBox(scene, 0xd4ad7f, 0, -0.06, 0, 10.6, 0.12, 8.6, false);
      for (let i = -5; i <= 5; i++) {
        addBox(scene, 0xb68b5c, i * 0.95, 0.003, 0, 0.03, 0.005, 8.6, false);
      }
      // Front wall & wainscoting
      addBox(scene, 0xf2ede1, 0, 2.1, -4.25, 10.6, 4.2, 0.16, false);
      addBox(scene, 0xd8cab2, 0, 0.45, -4.16, 10.6, 0.9, 0.05, false);
      // Right wall with wooden classroom door & wainscoting
      addBox(scene, 0xefeae0, 5.25, 2.1, 0, 0.16, 4.2, 8.6, false);
      addBox(scene, 0xd8cab2, 5.16, 0.45, 0, 0.05, 0.9, 8.6, false);
      addBox(scene, 0x9c6b3c, 5.14, 1.15, -3.05, 0.07, 2.3, 1.08, false); // Classroom door frame
      addBox(scene, 0xb9834f, 5.11, 1.12, -3.05, 0.05, 2.2, 0.96, false); // Door leaf
      addBox(scene, 0xc8ecfa, 5.08, 1.62, -3.05, 0.03, 0.52, 0.44, false); // Door glass window
      // Left wall with 3 large sunlit windows
      addBox(scene, 0xeee9dc, -5.25, 2.1, 0, 0.16, 4.2, 8.6, false);
      for (const wz of [-2.4, 0, 2.4]) {
        addBox(scene, 0xc99663, -5.15, 2.25, wz, 0.08, 2.0, 1.75, false);
        const sky = new T.Mesh(boxGeo, new T.MeshBasicMaterial({ color: 0xc8ecfa }));
        sky.position.set(-5.12, 2.25, wz);
        sky.scale.set(0.05, 1.82, 1.58);
        scene.add(sky);
        addBox(scene, 0xfaf6ee, -5.09, 2.25, wz, 0.04, 1.84, 0.04, false);
        addBox(scene, 0xfaf6ee, -5.09, 2.25, wz, 0.04, 0.04, 1.6, false);
      }

      // 2. Green Chalkboard + Interactive Center Smartboard + Wooden Podium
      addBox(scene, 0x8b5e34, 0, 2.18, -4.14, 6.9, 2.05, 0.08); // Frame
      addBox(scene, 0x244e3b, 0, 2.18, -4.09, 6.72, 1.88, 0.05); // Green slate
      addBox(scene, 0x9c6b3c, 0, 1.15, -4.02, 6.9, 0.06, 0.18); // Chalk tray
      addBox(scene, 0xffffff, -2.4, 1.20, -4.0, 0.14, 0.03, 0.03); // Chalk
      addBox(scene, 0xfde047, -2.2, 1.20, -4.0, 0.12, 0.03, 0.03);
      addBox(scene, 0x334155, 2.5, 1.21, -4.0, 0.18, 0.06, 0.08); // Eraser

      // Center Smartboard bezel & dynamic CanvasTexture screen
      addBox(scene, 0x1e293b, 0, 2.20, -4.04, 3.46, 1.76, 0.06);
      const sbCanvas = document.createElement('canvas');
      sbCanvas.width = 640;
      sbCanvas.height = 320;
      const sbCtx = sbCanvas.getContext('2d');
      const sbTex = new T.CanvasTexture(sbCanvas);
      const sbScreen = new T.Mesh(new T.PlaneGeometry(3.28, 1.60), new T.MeshBasicMaterial({ map: sbTex }));
      sbScreen.position.set(0, 2.20, -4.00);
      scene.add(sbScreen);

      // Teacher's wooden podium on front-left + spare mask prop
      const podium = new T.Group();
      podium.position.set(-2.35, 0, -3.15);
      scene.add(podium);
      addBox(podium, 0xb57c49, 0, 0.52, 0, 1.05, 1.04, 0.62);
      addBox(podium, 0xd49b66, 0, 1.06, 0, 1.14, 0.07, 0.70);
      // Open teacher laptop on podium
      addBox(podium, 0x475569, -0.18, 1.11, 0.04, 0.38, 0.02, 0.26);
      const lid = addBox(podium, 0x334155, -0.18, 1.23, -0.09, 0.38, 0.24, 0.02);
      lid.rotation.x = -0.22;

      // 3. Student Desks, Chairs & 8 Seated Elementary Students (including SHY girl!)
      const deskCoords = [
        { x: -3.0, z: -0.95, hair: 0x29221e, shirt: 0x3b82f6, girl: false, key: 'lib' },
        { x: -1.35, z: -0.95, hair: 0x231f20, shirt: 0xef4444, girl: true, key: 'lib' },
        { x: 1.35, z: -0.95, hair: 0x2c221e, shirt: 0x0ea5e9, girl: false, key: 'hosp' },
        { x: 3.0, z: -0.95, hair: 0x1f1a17, shirt: 0x10b981, girl: true, key: 'hosp' },
        { x: -3.0, z: 1.25, hair: 0x29221e, shirt: 0xf59e0b, girl: false, key: 'park' },
        { x: -1.35, z: 1.25, hair: 0x231f20, shirt: 0x8b5cf6, girl: true, shy: true, key: 'shy' }, // SHY Student right beside central aisle!
        { x: 1.35, z: 1.25, hair: 0x2c221e, shirt: 0x2563eb, girl: true, key: 'post' },
        { x: 3.0, z: 1.25, hair: 0x1f1a17, shirt: 0x14b8a6, girl: false, key: 'post' }
      ];

      const students = [];
      const englishProps = new T.Group();
      const chineseProps = new T.Group();
      const mathProps = new T.Group();
      scene.add(englishProps, chineseProps, mathProps);

      deskCoords.forEach((d, idx) => {
        const dg = new T.Group();
        dg.position.set(d.x, 0, d.z);
        scene.add(dg);

        // Desk steel legs + wood desktop + book cubby
        for (const lx of [-0.38, 0.38]) {
          for (const lz of [-0.22, 0.22]) addCyl(dg, 0x64748b, lx, 0.31, lz, 0.025, 0.62);
        }
        addBox(dg, 0x94a3b8, 0, 0.53, 0.02, 0.78, 0.11, 0.46);
        addBox(dg, 0xdba670, 0, 0.62, 0, 0.92, 0.05, 0.58);
        // Open white notebook & colorful pencil case on desk
        addBox(dg, 0xffffff, -0.08, 0.655, 0.05, 0.34, 0.015, 0.24);
        addBox(dg, d.shy ? 0x60a5fa : (idx % 2 ? 0xf472b6 : 0x34d399), 0.24, 0.665, -0.06, 0.20, 0.04, 0.09);

        // Wooden chair behind desk (+Z)
        const cz = 0.52;
        for (const lx of [-0.20, 0.20]) {
          for (const lz of [cz - 0.16, cz + 0.16]) addCyl(dg, 0x64748b, lx, 0.19, lz, 0.022, 0.38);
        }
        addBox(dg, 0xc68b53, 0, 0.38, cz, 0.46, 0.04, 0.40);
        addBox(dg, 0xc68b53, 0, 0.64, cz + 0.18, 0.44, 0.26, 0.04);

        // Seated Elementary Student
        const sg = new T.Group();
        sg.position.set(0, 0, cz);
        dg.add(sg);
        addBox(sg, 0x334155, -0.10, 0.43, -0.12, 0.13, 0.10, 0.30); // Seated thighs
        addBox(sg, 0x334155, 0.10, 0.43, -0.12, 0.13, 0.10, 0.30);
        addCyl(sg, 0x334155, -0.10, 0.22, -0.24, 0.055, 0.34); // Calves
        addCyl(sg, 0x334155, 0.10, 0.22, -0.24, 0.055, 0.34);

        const torso = new T.Group();
        torso.position.set(0, 0.46, 0);
        sg.add(torso);
        addSph(torso, d.shirt, 0, 0.22, 0, 0.19, 0.25, 0.14);
        // Red scarf (红领巾)
        addBox(torso, 0xdc2626, 0, 0.36, -0.11, 0.14, 0.08, 0.06);

        const head = new T.Group();
        head.position.set(0, 0.54, 0);
        torso.add(head);
        addSph(head, 0xf2c29b, 0, 0, 0, 0.155, 0.165, 0.15);
        addSph(head, d.hair, 0, 0.05, 0.02, 0.162, 0.14, 0.158);
        if (d.girl) {
          addSph(head, d.hair, -0.17, -0.02, 0.03, 0.05, 0.11, 0.05);
          addSph(head, d.hair, 0.17, -0.02, 0.03, 0.05, 0.11, 0.05);
        }
        // Eyes facing -Z
        addSph(head, 0x1e293b, -0.055, 0.01, -0.142, 0.018, 0.024, 0.01);
        addSph(head, 0x1e293b, 0.055, 0.01, -0.142, 0.018, 0.024, 0.01);
        if (d.shy) {
          // Rosy shy cheeks + yellow pencil in right hand!
          addSph(head, 0xfda4af, -0.095, -0.03, -0.13, 0.026, 0.015, 0.01);
          addSph(head, 0xfda4af, 0.095, -0.03, -0.13, 0.026, 0.015, 0.01);
        }

        const rArm = new T.Group();
        rArm.position.set(0.19, 0.34, 0);
        torso.add(rArm);
        addCyl(rArm, d.shirt, 0, -0.11, -0.10, 0.045, 0.24).rotation.x = 0.9;
        if (d.shy) {
          // Bright yellow pencil held by the shy student to show Bumi!
          const pencil = addCyl(rArm, 0xfacc15, 0, -0.16, -0.24, 0.014, 0.18);
          pencil.rotation.x = 0.35;
        }
        const lArm = new T.Group();
        lArm.position.set(-0.19, 0.34, 0);
        torso.add(lArm);
        addCyl(lArm, d.shirt, 0, -0.11, -0.10, 0.045, 0.24).rotation.x = 0.9;

        // Visual floating bubble above SHY student (pure pictorial icon, no text!)
        let bubble = null;
        if (d.shy) {
          const bc = document.createElement('canvas');
          bc.width = 128; bc.height = 128;
          const bctx = bc.getContext('2d');
          const btex = new T.CanvasTexture(bc);
          const sprite = new T.Sprite(new T.SpriteMaterial({ map: btex, transparent: true }));
          sprite.position.set(d.x - 0.26, 1.28, d.z + 0.58);
          sprite.scale.set(0.42, 0.42, 1);
          scene.add(sprite);
          bubble = { bc, bctx, btex, sprite, active: null };
        }

        students.push({ x: d.x, z: d.z, shy: Boolean(d.shy), key: d.key, torso, head, rArm, lArm, bubble });
      });

      // Mode-specific 3D Classroom Props (zero text!)
      // English: 4 miniature 3D landmark models sitting on group desks
      const addLandmarkMini = (x, z, color, roof) => {
        const g = new T.Group();
        g.position.set(x, 0.65, z - 0.18);
        addBox(g, color, 0, 0.06, 0, 0.14, 0.12, 0.12);
        const cone = new T.Mesh(new T.ConeGeometry(0.11, 0.09, 4), mat(roof));
        cone.position.set(0, 0.16, 0);
        cone.rotation.y = Math.PI / 4;
        g.add(cone);
        englishProps.add(g);
      };
      addLandmarkMini(-1.35, -0.95, 0xdbeafe, 0x2563eb);
      addLandmarkMini(1.35, -0.95, 0xfee2e2, 0xdc2626);
      addLandmarkMini(-3.0, 1.25, 0xdcfce7, 0x16a34a);
      addLandmarkMini(1.35, 1.25, 0xfef3c7, 0xd97706);

      // Chinese: Bamboo poetry scrolls on desks + spare green alien mask on podium
      deskCoords.forEach(d => {
        const sc = addCyl(chineseProps, 0xfef3c7, d.x + 0.18, 0.665, d.z + 0.12, 0.025, 0.24);
        sc.rotation.z = Math.PI / 2;
      });
      addSph(chineseProps, 0x86efac, -2.05, 1.13, -3.15, 0.11, 0.09, 0.11);

      // Math: Colorful 3D floor-tape coordinate grid in central aisle + 3D orange cones + 3D spinning gold star!
      const gridCenterZ = -2.25;
      for (let i = 0; i <= 4; i++) {
        const pos = -0.9 + i * 0.45;
        addBox(mathProps, 0x38bdf8, pos, 0.008, gridCenterZ, 0.03, 0.008, 1.8, false);
        addBox(mathProps, 0xfbbf24, 0, 0.008, gridCenterZ - 0.9 + i * 0.45, 1.8, 0.008, 0.03, false);
      }
      const mathCones = [
        { x: -0.22, z: -2.02 },
        { x: 0.22, z: -2.48 }
      ];
      mathCones.forEach(c => {
        addBox(mathProps, 0xf97316, c.x, 0.02, c.z, 0.24, 0.03, 0.24);
        const cone = new T.Mesh(new T.ConeGeometry(0.095, 0.28, 16), mat(0xf97316));
        cone.position.set(c.x, 0.16, c.z);
        cone.castShadow = true;
        mathProps.add(cone);
        addCyl(mathProps, 0xffffff, c.x, 0.14, c.z, 0.065, 0.05, false);
      });
      const starGoal = new T.Mesh(new T.OctahedronGeometry(0.16, 0), mat(0xeab308, 0.35, 0.3));
      starGoal.position.set(0.67, 0.24, -2.92);
      mathProps.add(starGoal);

      // 4. Standing Teacher on Right Side Holding Matte-Black Xiaomi Remote!
      const teacher = new T.Group();
      teacher.position.set(4.05, 0, -2.05);
      teacher.rotation.y = -Math.PI * 0.38; // facing diagonally toward students & central aisle
      scene.add(teacher);
      addCyl(teacher, 0x334155, -0.10, 0.42, 0, 0.075, 0.84);
      addCyl(teacher, 0x334155, 0.10, 0.42, 0, 0.075, 0.84);
      addSph(teacher, 0xb88352, 0, 1.08, 0, 0.21, 0.32, 0.15); // Camel cardigan
      addBox(teacher, 0xfefce8, 0, 1.12, 0.11, 0.14, 0.28, 0.06); // Blouse
      const tHead = new T.Group();
      tHead.position.set(0, 1.54, 0);
      teacher.add(tHead);
      addSph(tHead, 0xf2c29b, 0, 0, 0, 0.15, 0.17, 0.15);
      addSph(tHead, 0x241c18, 0, 0.05, -0.03, 0.158, 0.155, 0.158);
      addSph(tHead, 0x241c18, 0, -0.05, -0.15, 0.085, 0.085, 0.085); // Low bun
      addSph(tHead, 0x1e293b, -0.05, 0.01, 0.142, 0.016, 0.022, 0.01);
      addSph(tHead, 0x1e293b, 0.05, 0.01, 0.142, 0.016, 0.022, 0.01);
      // Teacher's left arm relaxed at side
      const tLeftArm = new T.Group();
      tLeftArm.position.set(-0.22, 1.28, 0);
      teacher.add(tLeftArm);
      addCyl(tLeftArm, 0xb88352, -0.02, -0.15, 0.04, 0.048, 0.30).rotation.z = 0.12;
      addSph(tLeftArm, 0xf2c29b, -0.04, -0.31, 0.05, 0.042, 0.042, 0.042);
      // Teacher's right arm holding the black Xiaomi remote forward
      const tRemoteArm = new T.Group();
      tRemoteArm.position.set(0.22, 1.28, 0);
      teacher.add(tRemoteArm);
      addCyl(tRemoteArm, 0xb88352, 0, -0.12, 0.14, 0.05, 0.28).rotation.x = -0.95;
      addSph(tRemoteArm, 0xf2c29b, 0, -0.19, 0.24, 0.042, 0.042, 0.042);
      const tRemoteMesh = addBox(tRemoteArm, 0x111827, 0, -0.20, 0.31, 0.055, 0.022, 0.16);
      // Expanding cyan signal ring around the teacher's remote when pressed
      const signalRing = new T.Mesh(
        new T.RingGeometry(0.08, 0.12, 24),
        new T.MeshBasicMaterial({ color: 0x38bdf8, side: T.DoubleSide, transparent: true, opacity: 0 })
      );
      signalRing.rotation.x = -Math.PI / 2;
      signalRing.position.set(0, -0.18, 0.32);
      tRemoteArm.add(signalRing);

      // 5. 94cm White Humanoid Robot Bumi (Faithful to stand-34.webp + Swappable 3D Masks!)
      const bumi = new T.Group();
      scene.add(bumi);
      const bBody = new T.Group();
      bumi.add(bBody);

      // Torso & dark cylindrical waist
      addSph(bBody, 0xf8fafc, 0, 0.56, 0, 0.145, 0.165, 0.105);
      addCyl(bBody, 0x94a3b8, 0, 0.39, 0, 0.075, 0.09);
      addSph(bBody, 0xf1f5f9, 0, 0.32, 0, 0.12, 0.07, 0.095);

      // Head & Recessed Dark Visor with Glowing Cyan Eyes
      const bHead = new T.Group();
      bHead.position.set(0, 0.81, 0);
      bBody.add(bHead);
      addSph(bHead, 0xffffff, 0, 0, 0, 0.125, 0.135, 0.12);
      addBox(bHead, 0x1e293b, 0, 0.015, 0.106, 0.145, 0.048, 0.03);
      const eyeMat = new T.MeshBasicMaterial({ color: 0x67e8f9 });
      const lEye = new T.Mesh(sphGeo, eyeMat);
      lEye.position.set(-0.038, 0.015, 0.122); lEye.scale.set(0.016, 0.016, 0.008);
      const rEye = new T.Mesh(sphGeo, eyeMat);
      rEye.position.set(0.038, 0.015, 0.122); rEye.scale.set(0.016, 0.016, 0.008);
      bHead.add(lEye, rEye);

      // Swappable 3D Role Masks on Bumi!
      // (A) English: Green Alien Antenna Headband
      const maskAlien = new T.Group();
      bHead.add(maskAlien);
      const band = new T.Mesh(new T.TorusGeometry(0.122, 0.016, 10, 24), mat(0x22c55e));
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.055;
      maskAlien.add(band);
      for (const sx of [-0.065, 0.065]) {
        const stalk = addCyl(maskAlien, 0x22c55e, sx, 0.16, 0, 0.012, 0.14);
        stalk.rotation.z = sx < 0 ? 0.25 : -0.25;
        addSph(maskAlien, 0x86efac, sx * 1.35, 0.23, 0, 0.032, 0.032, 0.032);
      }

      // (B) Chinese: Tang Poet Li Bai Scholar Hat + Paper Whiskers
      const maskLibai = new T.Group();
      bHead.add(maskLibai);
      addBox(maskLibai, 0xd4a373, 0, 0.13, 0, 0.17, 0.09, 0.16);
      addBox(maskLibai, 0xbc8a5f, 0, 0.19, -0.02, 0.13, 0.09, 0.11);
      addBox(maskLibai, 0xd4a373, -0.15, 0.12, -0.02, 0.12, 0.022, 0.045).rotation.z = 0.2;
      addBox(maskLibai, 0xd4a373, 0.15, 0.12, -0.02, 0.12, 0.022, 0.045).rotation.z = -0.2;
      // Cute paper whiskers
      addBox(maskLibai, 0xfef3c7, -0.065, -0.045, 0.118, 0.075, 0.016, 0.01).rotation.z = 0.28;
      addBox(maskLibai, 0xfef3c7, 0.065, -0.045, 0.118, 0.075, 0.016, 0.01).rotation.z = -0.28;

      // (C) Math: Yellow Apprentice Chest Badge + Glowing Floor Ring
      const maskMath = new T.Group();
      bBody.add(maskMath);
      addBox(maskMath, 0xfacc15, 0.045, 0.59, 0.104, 0.085, 0.045, 0.015);
      const mathRing = new T.Mesh(
        new T.RingGeometry(0.20, 0.24, 28),
        new T.MeshBasicMaterial({ color: 0x38bdf8, side: T.DoubleSide })
      );
      mathRing.rotation.x = -Math.PI / 2;
      mathRing.position.y = 0.012;
      maskMath.add(mathRing);

      // Articulated Arms & Bipedal Legs
      const makeLimb = (parent, x, y, upperLen, lowerLen, foot) => {
        const pivot = new T.Group();
        pivot.position.set(x, y, 0);
        parent.add(pivot);
        addSph(pivot, 0xe2e8f0, 0, 0, 0, 0.042, 0.042, 0.042);
        addCyl(pivot, 0xf8fafc, 0, -upperLen * 0.5, 0, 0.036, upperLen);
        const knee = new T.Group();
        knee.position.set(0, -upperLen, 0);
        pivot.add(knee);
        addSph(knee, 0xcbd5e1, 0, 0, 0, 0.038, 0.038, 0.038);
        addCyl(knee, 0xf8fafc, 0, -lowerLen * 0.5, 0, 0.033, lowerLen);
        if (foot) {
          addSph(knee, 0xffffff, 0, -lowerLen - 0.02, 0.025, 0.052, 0.032, 0.085);
        } else {
          addSph(knee, 0xffffff, 0, -lowerLen, 0, 0.038, 0.038, 0.038);
        }
        return { pivot, knee };
      };
      const bLeftArm = makeLimb(bBody, -0.175, 0.66, 0.16, 0.15, false);
      const bRightArm = makeLimb(bBody, 0.175, 0.66, 0.16, 0.15, false);
      const bLeftLeg = makeLimb(bBody, -0.075, 0.33, 0.14, 0.14, true);
      const bRightLeg = makeLimb(bBody, 0.075, 0.33, 0.14, 0.14, true);

      // Soft aisle spot ring right beside the SHY student's desk + click-target floor ring
      const shySpotRing = new T.Mesh(
        new T.RingGeometry(0.24, 0.30, 28),
        new T.MeshBasicMaterial({ color: 0xa855f7, side: T.DoubleSide, transparent: true, opacity: 0.55 })
      );
      shySpotRing.rotation.x = -Math.PI / 2;
      shySpotRing.position.set(-0.66, 0.01, 1.38);
      scene.add(shySpotRing);

      const clickRing = new T.Mesh(
        new T.RingGeometry(0.16, 0.22, 24),
        new T.MeshBasicMaterial({ color: 0x10b981, side: T.DoubleSide, transparent: true, opacity: 0 })
      );
      clickRing.rotation.x = -Math.PI / 2;
      clickRing.position.y = 0.012;
      scene.add(clickRing);

      // Pure Pictorial Overhead Reaction Sprite for Bumi (drawn shapes, zero text!)
      const bEmoteCanvas = document.createElement('canvas');
      bEmoteCanvas.width = 128; bEmoteCanvas.height = 128;
      const bEmoteCtx = bEmoteCanvas.getContext('2d');
      const bEmoteTex = new T.CanvasTexture(bEmoteCanvas);
      const bEmote = new T.Sprite(new T.SpriteMaterial({ map: bEmoteTex, transparent: true }));
      bEmote.position.set(0, 1.18, 0);
      bEmote.scale.set(0.34, 0.34, 1);
      bumi.add(bEmote);
      let lastEmote = '';
      function setBumiEmote(kind) {
        if (lastEmote === kind) return;
        lastEmote = kind;
        bEmoteCtx.clearRect(0, 0, 128, 128);
        if (kind) {
          bEmoteCtx.fillStyle = 'rgba(255,255,255,0.95)';
          bEmoteCtx.beginPath();
          bEmoteCtx.arc(64, 60, 44, 0, Math.PI * 2);
          bEmoteCtx.fill();
          bEmoteCtx.strokeStyle = kind === 'bulb' ? '#f59e0b' : '#10b981';
          bEmoteCtx.lineWidth = 6;
          bEmoteCtx.stroke();
          if (kind === 'bulb') {
            // Curious glowing lightbulb shape
            bEmoteCtx.fillStyle = '#fbbf24';
            bEmoteCtx.beginPath();
            bEmoteCtx.arc(64, 52, 17, 0, Math.PI * 2);
            bEmoteCtx.fill();
            bEmoteCtx.fillStyle = '#64748b';
            bEmoteCtx.fillRect(56, 68, 16, 9);
          } else {
            // 5-point gold star shape
            bEmoteCtx.fillStyle = '#eab308';
            bEmoteCtx.beginPath();
            for (let i = 0; i < 10; i++) {
              const r = i % 2 === 0 ? 22 : 10;
              const a = (i * Math.PI) / 5 - Math.PI / 2;
              bEmoteCtx[i === 0 ? 'moveTo' : 'lineTo'](64 + Math.cos(a) * r, 60 + Math.sin(a) * r);
            }
            bEmoteCtx.closePath();
            bEmoteCtx.fill();
          }
        }
        bEmoteTex.needsUpdate = true;
      }

      function drawShyBubble(b, active) {
        if (b.active === active) return;
        b.active = active;
        b.bctx.clearRect(0, 0, 128, 128);
        b.bctx.fillStyle = active ? 'rgba(254, 249, 195, 0.96)' : 'rgba(243, 232, 255, 0.90)';
        b.bctx.beginPath();
        b.bctx.arc(64, 60, 44, 0, Math.PI * 2);
        b.bctx.fill();
        b.bctx.strokeStyle = active ? '#eab308' : '#a855f7';
        b.bctx.lineWidth = 5;
        b.bctx.stroke();
        if (active) {
          // Draw crisp little yellow pencil icon — student teaching Bumi!
          b.bctx.save();
          b.bctx.translate(64, 60);
          b.bctx.rotate(-0.6);
          b.bctx.fillStyle = '#eab308';
          b.bctx.fillRect(-8, -22, 16, 36);
          b.bctx.fillStyle = '#fde68a';
          b.bctx.beginPath();
          b.bctx.moveTo(-8, -22); b.bctx.lineTo(0, -36); b.bctx.lineTo(8, -22);
          b.bctx.fill();
          b.bctx.fillStyle = '#f43f5e';
          b.bctx.fillRect(-8, 14, 16, 8);
          b.bctx.restore();
        } else {
          // Three quiet purple dots (...) showing shyness
          b.bctx.fillStyle = '#7e22ce';
          for (const dx of [-18, 0, 18]) {
            b.bctx.beginPath(); b.bctx.arc(64 + dx, 60, 5.5, 0, Math.PI * 2); b.bctx.fill();
          }
        }
        b.btex.needsUpdate = true;
      }

      // Click anywhere on the classroom floor to steer Bumi there!
      const raycaster = new T.Raycaster();
      const pointer = new T.Vector2();
      let downPt = null;
      renderer.domElement.addEventListener('pointerdown', e => {
        if (e.target.closest('.mi-remote')) return;
        downPt = { x: e.clientX, y: e.clientY };
      });
      renderer.domElement.addEventListener('pointerup', e => {
        if (!downPt || Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 6) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(floor);
        if (hits.length) {
          state.targetX = Math.max(-4.3, Math.min(3.6, hits[0].point.x));
          state.targetZ = Math.max(-3.1, Math.min(3.2, hits[0].point.z));
          flashRemote();
        }
      });

      syncSceneMode = () => {
        englishProps.visible = state.mode === 'english';
        chineseProps.visible = state.mode === 'chinese';
        mathProps.visible = state.mode === 'math';
        maskAlien.visible = state.mode === 'english';
        maskLibai.visible = state.mode === 'chinese';
        maskMath.visible = state.mode === 'math';
        if (state.mode === 'math') {
          state.rx = -0.67; state.rz = -1.58; state.ry = Math.PI;
        } else {
          state.rx = 0; state.rz = 2.15; state.ry = Math.PI;
        }
        state.targetX = state.targetZ = null;
        state.pose = ''; state.poseTimer = 0;
      };
      syncSceneMode();

      function blocked(nx, nz) {
        if (nx < -4.4 || nx > 3.65 || nz < -3.25 || nz > 3.35) return 'wall';
        if (nx < -1.65 && nx > -3.05 && nz < -2.65) return 'podium';
        for (const d of deskCoords) {
          if (Math.abs(nx - d.x) < 0.62 && nz > d.z - 0.44 && nz < d.z + 0.82) return 'desk';
        }
        if (state.mode === 'math') {
          for (const c of mathCones) {
            if (Math.hypot(nx - c.x, nz - c.z) < 0.25) return 'cone';
          }
        }
        return '';
      }

      const resize = () => {
        const w = stageEl.clientWidth || 800;
        const h = stageEl.clientHeight || Math.round(w * 9 / 16);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
      ro?.observe(stageEl);

      let prevTime = performance.now();
      let walkPhase = 0;
      let sbFrame = 0;
      let rafId = 0;
      let paused = false;

      function animate(now) {
        if (paused) return;
        const dt = Math.min(0.05, (now - prevTime) * 0.001);
        prevTime = now;
        const sec = now * 0.001;

        // Movement & Turning
        let moveVel = 0;
        let turnVel = 0;
        if (state.keys.up) moveVel += 1.45;
        if (state.keys.down) moveVel -= 1.05;
        if (state.stepPulse > 0) {
          state.stepPulse -= dt;
          moveVel = state.stepDir * 1.45;
        }
        if (state.keys.left) turnVel += 2.3;
        if (state.keys.right) turnVel -= 2.3;
        if (state.turnPulse > 0) {
          state.turnPulse -= dt;
          turnVel = state.turnDir * 2.45;
        }

        if (state.targetX !== null && state.targetZ !== null) {
          clickRing.position.set(state.targetX, 0.012, state.targetZ);
          clickRing.material.opacity = 0.7;
          const dx = state.targetX - state.rx;
          const dz = state.targetZ - state.rz;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.12) {
            state.targetX = state.targetZ = null;
          } else {
            const desiredYaw = Math.atan2(dx, dz);
            let diff = desiredYaw - state.ry;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) > 0.18) turnVel = Math.sign(diff) * 2.8;
            else moveVel = 1.45;
          }
        } else {
          clickRing.material.opacity = 0;
        }

        state.ry += turnVel * dt;
        let moving = Math.abs(moveVel) > 0.01 || Math.abs(turnVel) > 0.05;
        if (Math.abs(moveVel) > 0.01) {
          const nx = state.rx + Math.sin(state.ry) * moveVel * dt;
          const nz = state.rz + Math.cos(state.ry) * moveVel * dt;
          const hit = blocked(nx, nz);
          if (!hit) {
            state.rx = nx;
            state.rz = nz;
          } else {
            state.targetX = state.targetZ = null;
            if (hit === 'cone' || hit === 'desk') {
              state.pose = 'tilt';
              state.poseTimer = 1.4;
            }
            moving = false;
          }
        }

        bumi.position.set(state.rx, 0, state.rz);
        bumi.rotation.y = state.ry;

        // Bipedal Walking Gait & Expressive Poses
        if (state.poseTimer > 0) state.poseTimer -= dt;
        else state.pose = '';

        if (moving) {
          walkPhase += dt * 9.5;
          const s = Math.sin(walkPhase);
          bLeftLeg.pivot.rotation.x = s * 0.52;
          bRightLeg.pivot.rotation.x = -s * 0.52;
          bLeftLeg.knee.rotation.x = Math.max(0, -s) * 0.45;
          bRightLeg.knee.rotation.x = Math.max(0, s) * 0.45;
          bLeftArm.pivot.rotation.x = -s * 0.42;
          bRightArm.pivot.rotation.x = s * 0.42;
          bBody.position.y = Math.abs(Math.cos(walkPhase)) * 0.022;
          bHead.rotation.z = Math.sin(walkPhase * 0.5) * 0.05;
        } else if (state.pose === 'dance') {
          const d = sec * 8;
          bBody.position.y = Math.abs(Math.sin(d)) * 0.045;
          bBody.rotation.z = Math.sin(d * 0.5) * 0.12;
          bLeftArm.pivot.rotation.x = -2.3 + Math.sin(d) * 0.35;
          bRightArm.pivot.rotation.x = -2.3 - Math.sin(d) * 0.35;
          bLeftLeg.pivot.rotation.x = Math.sin(d) * 0.25;
          bRightLeg.pivot.rotation.x = -Math.sin(d) * 0.25;
          bHead.rotation.z = Math.sin(d * 0.5) * 0.16;
        } else if (state.pose === 'tilt') {
          bBody.position.y = 0;
          bBody.rotation.z = 0;
          bHead.rotation.z = 0.36; // Curious head tilt!
          bRightArm.pivot.rotation.x = -1.1;
          bLeftArm.pivot.rotation.x = 0;
          bLeftLeg.pivot.rotation.x = bRightLeg.pivot.rotation.x = 0;
        } else if (state.pose === 'wave') {
          bHead.rotation.z = -0.12;
          bRightArm.pivot.rotation.x = -2.4 + Math.sin(sec * 10) * 0.25;
        } else {
          bBody.position.y = Math.sin(sec * 2.2) * 0.006;
          bBody.rotation.z = 0;
          bHead.rotation.z = 0;
          bLeftLeg.pivot.rotation.x = bRightLeg.pivot.rotation.x = 0;
          bLeftLeg.knee.rotation.x = bRightLeg.knee.rotation.x = 0;
          bLeftArm.pivot.rotation.x = bRightArm.pivot.rotation.x = 0;
        }

        // Check proximity to students (especially SHY student!) & math star goal
        let nearKey = '';
        let nearShy = false;
        students.forEach(st => {
          const dist = Math.hypot(state.rx - st.x, state.rz - st.z);
          if (dist < 1.15) nearKey = st.key;
          if (st.shy) {
            const active = dist < 1.25;
            nearShy = active;
            shySpotRing.material.color.setHex(active ? 0xeab308 : 0xa855f7);
            shySpotRing.scale.setScalar(1 + Math.sin(sec * 3.5) * 0.08);
            drawShyBubble(st.bubble, active);
            // Shy student sits hunched looking down until Bumi approaches at eye level -> sits up & holds out pencil!
            const targetLean = active ? 0.04 : 0.28;
            const targetHeadPitch = active ? -0.06 : 0.38;
            const targetArmLift = active ? -0.75 + Math.sin(sec * 4) * 0.08 : 0;
            st.torso.rotation.x += (targetLean - st.torso.rotation.x) * 0.1;
            st.head.rotation.x += (targetHeadPitch - st.head.rotation.x) * 0.1;
            st.rArm.rotation.x += (targetArmLift - st.rArm.rotation.x) * 0.12;
            if (active) {
              st.head.rotation.y = Math.max(-0.6, Math.min(0.6, Math.atan2(state.rx - st.x, -(state.rz - st.z)) * 0.4));
            } else {
              st.head.rotation.y *= 0.9;
            }
          } else {
            // Other kids turn head gently toward Bumi when nearby & cheer when Bumi dances!
            const watch = dist < 2.2 ? Math.max(-0.5, Math.min(0.5, (state.rx - st.x) * 0.25)) : 0;
            st.head.rotation.y += (watch - st.head.rotation.y) * 0.08;
            const cheer = state.pose === 'dance' ? -1.4 + Math.sin(sec * 9 + st.x) * 0.2 : 0;
            st.lArm.rotation.x += (cheer - st.lArm.rotation.x) * 0.12;
            st.rArm.rotation.x += (cheer - st.rArm.rotation.x) * 0.12;
          }
        });
        state.nearKey = nearKey;

        const atMathGoal = state.mode === 'math' && Math.hypot(state.rx - starGoal.position.x, state.rz - starGoal.position.z) < 0.35;
        starGoal.rotation.y = sec * 2.2;

        if (state.pose === 'tilt' || nearShy) setBumiEmote('bulb');
        else if (state.pose === 'dance' || atMathGoal) setBumiEmote('star');
        else setBumiEmote('');

        // Teacher remote pulse animation
        if (state.remoteFlash > 0) {
          state.remoteFlash -= dt;
          const p = 1 - state.remoteFlash / 0.35;
          signalRing.scale.setScalar(1 + p * 2.5);
          signalRing.material.opacity = Math.max(0, 0.75 * (1 - p));
          tRemoteMesh.position.y = -0.20 - Math.sin(p * Math.PI) * 0.015;
        } else {
          signalRing.material.opacity = 0;
        }

        // Follow-cam vs Overview-cam
        if (camMode === 'follow') {
          const desiredPos = new T.Vector3(
            state.rx - Math.sin(state.ry) * 2.4,
            1.85,
            state.rz - Math.cos(state.ry) * 2.4
          );
          camera.position.lerp(desiredPos, 0.08);
          if (controls) controls.target.lerp(new T.Vector3(state.rx, 0.75, state.rz), 0.12);
          else camera.lookAt(state.rx, 0.75, state.rz);
        }
        controls?.update();

        // Refresh smartboard visual canvas at ~15fps
        if (++sbFrame % 4 === 0) {
          drawSmartboardSlide(sbCtx, sbCanvas.width, sbCanvas.height, state.mode, state.rx, state.rz, nearKey, sec);
          sbTex.needsUpdate = true;
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }
      rafId = requestAnimationFrame(animate);

      simCtrl = {
        pause() {
          if (paused) return;
          paused = true;
          cancelAnimationFrame(rafId);
          state.keys.up = state.keys.down = state.keys.left = state.keys.right = false;
        },
        resume() {
          if (!paused) return;
          paused = false;
          prevTime = performance.now();
          resize();
          rafId = requestAnimationFrame(animate);
        },
        dispose() {
          paused = true;
          cancelAnimationFrame(rafId);
          ro?.disconnect();
          controls?.dispose();
          renderer.dispose();
        }
      };

      container.querySelectorAll('[data-sim-cam]').forEach(btn => {
        btn.addEventListener('click', () => {
          camMode = btn.dataset.simCam;
          container.querySelectorAll('[data-sim-cam]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
          if (camMode === 'overview') {
            camera.position.set(0, 5.2, 6.9);
            controls?.target.set(0, 0.85, -0.3);
          }
        });
      });
    }

    container.querySelectorAll('[data-sim-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.simMode;
        container.querySelectorAll('[data-sim-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        syncSceneMode();
      });
    });

    return {
      pause: () => simCtrl?.pause(),
      resume: () => simCtrl?.resume(),
      setMode: mode => {
        const btn = container.querySelector(`[data-sim-mode="${mode}"]`);
        btn?.click();
      },
      dispose: () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        simCtrl?.dispose();
      }
    };
  };
})();
