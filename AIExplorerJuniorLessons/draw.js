const inkColors = [
  ['coral', '珊瑚红', P.coral],
  ['teal', '江水绿', P.teal],
  ['gold', '向阳黄', P.gold],
  ['ink', '墨绿色', P.ink],
];
function drawLab(s, film = false) {
  const base = sketch(s.base);
  if (film) {
    const motif = s.base === 'bridge' ? 'flower' : 'star';
    return labResult(
      canvasBox(
        svg(base + (s.example ? icon(motif, 180, 59, 1) : '') + (s.example === 2 ? icon(motif, 231, 38, 0.7) : ''))
      ),
      '',
      ''
    );
  }
  function sheet(withInk) {
    return (
      '<div class="sheet">' +
      svg(base) +
      (withInk ? '<canvas width="840" height="360" aria-label="我的画纸，点按或拖动画画"></canvas>' : '') +
      '</div>'
    );
  }
  const scene = s.compare
    ? '<div class="diptych"><figure>' +
      sheet(false) +
      '<figcaption>原来的草图</figcaption></figure><figure>' +
      sheet(true) +
      '<figcaption>我的作品</figcaption></figure></div>'
    : sheet(true);
  const choices = row('挑草图', [
    pill('base-cable', '过江缆车', s.base === 'cable'),
    pill('base-bridge', '江上拱桥', s.base === 'bridge'),
  ]);
  const tools = row('工具', [
    pill('pen', '画笔', s.tool === 'pen'),
    pill('erase', '橡皮', s.tool === 'erase'),
    pill('star', '星星贴', s.tool === 'star'),
    pill('flower', '小花贴', s.tool === 'flower'),
  ]);
  const colors = row(
    '颜色',
    inkColors.map(([id, name, color]) =>
      pill('ink-' + id, '<i class="ink-dot" style="background:' + color + '"></i>' + name, s.color === color)
    )
  );
  const edit = buttons(
    actionButton('stamp', '贴在天空'),
    actionButton('undo', '撤回一笔'),
    actionButton('compare', '并排看前后')
  );
  return labResult(
    scene,
    s.compare ? buttons(actionButton('compare', '继续画')) : choices + tools + colors + edit,
    s.compare ? '指一指：你在哪里加上了自己的想法？' : '点一下也能落笔。贴纸可点画纸放置，也可直接贴在天空。'
  );
}
function applyDraw(s, a) {
  if (a.startsWith('base-')) {
    s.byBase ??= {};
    s.byBase[s.base] = s.marks;
    s.base = a.slice(5);
    s.marks = s.byBase[s.base] || [];
  } else if (a.startsWith('ink-')) {
    s.color = inkColors.find((c) => c[0] === a.slice(4))[2];
    s.tool = 'pen';
  } else if (a === 'compare') s.compare = !s.compare;
  else if (a === 'undo') s.marks.pop();
  else if (a === 'stamp') {
    const n = s.marks.length;
    s.marks.push({ tool: s.tool === 'flower' ? 'flower' : 'star', pts: [[90 + (n % 8) * 46, 44 + (n % 3) * 14]] });
  } else s.tool = a;
}
function paint(canvas, s) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.clearRect(0, 0, 560, 240);
  for (const mark of s.marks) {
    const [x, y] = mark.pts[0];
    ctx.save();
    ctx.translate(x, y);
    if (mark.tool === 'star' || mark.tool === 'flower') {
      const star = mark.tool === 'star';
      ctx.fillStyle = star ? P.gold : P.coral;
      ctx.beginPath();
      if (star) {
        for (let k = 0; k < 10; k++) {
          const t = (k * Math.PI) / 5 - Math.PI / 2,
            r = k % 2 ? 8 : 19;
          ctx[k ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(10 * Math.cos((k * 2 * Math.PI) / 5), 10 * Math.sin((k * 2 * Math.PI) / 5), 8, 0, 2 * Math.PI);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, 2 * Math.PI);
        ctx.fillStyle = P.gold;
        ctx.fill();
      }
    } else {
      const erase = mark.tool === 'erase';
      ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ctx.fillStyle = mark.color;
      ctx.lineWidth = erase ? 22 : 5;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (const [px, py] of mark.pts.slice(1)) ctx.lineTo(px - x, py - y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function attachDrawing(root, s) {
  const canvas = root.querySelector('canvas');
  if (!canvas) return;
  paint(canvas, s);
  if (s.compare) return;
  let current = null,
    pointer;
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return [
      Math.max(0, Math.min(560, ((e.clientX - r.left) * 560) / r.width)),
      Math.max(0, Math.min(240, ((e.clientY - r.top) * 240) / r.height)),
    ];
  }
  canvas.onpointerdown = (e) => {
    if (current || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    current = { tool: s.tool, color: s.color, pts: [pos(e)] };
    s.marks.push(current);
    paint(canvas, s);
  };
  canvas.onpointermove = (e) => {
    if (!current || pointer !== e.pointerId || !['pen', 'erase'].includes(current.tool)) return;
    current.pts.push(pos(e));
    paint(canvas, s);
  };
  canvas.onlostpointercapture = () => {
    current = null;
  };
}
