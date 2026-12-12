function campus(s) {
  const lamp = s.device === 'lamp',
    speaker = s.device === 'speaker';
  const picture = svg(
    rect(0, 0, 560, 240, '#e3e8cb') +
      rect(0, 159, 560, 81, '#dfbf91') +
      rect(37, 27, 128, 76, '#b5d7ca', 4) +
      path('M100 28V102 M38 67H165', 'none', P.paper, 5) +
      (s.lit ? at(160, 125, drawings.lampLit, 2.1) : '') +
      icon('lamp', 170, 133, 2.0) +
      icon('speaker', 390, 127, 1.7) +
      (s.heard === 'music' ? icon('note', 444, 73, 0.9) : '') +
      textAt(163, 217, '普通台灯') +
      textAt(387, 217, '语音音箱')
  );
  const targets =
    '<button class="hotspot left" data-act="lamp" aria-label="探索普通台灯">①</button><button class="hotspot right" data-act="speaker" aria-label="探索语音音箱">②</button>';
  const controls =
    buttons(pill('lamp', '① 台灯', lamp), pill('speaker', '② 音箱', speaker)) +
    (lamp
      ? buttons(actionButton('switch', s.lit ? '按下开关 · 关灯' : '按下开关 · 开灯'))
      : speaker
        ? buttons(actionButton('light', '说「开灯」'), actionButton('music', '说「放音乐」'))
        : '');
  const feedback = lamp
    ? s.lit
      ? '手按开关，灯亮了。'
      : '它等着人按开关。'
    : speaker
      ? s.heard === 'light'
        ? '它认出了“开灯”，灯亮了。'
        : s.heard === 'music'
          ? '它认出了“放音乐”，播放了旋律。'
          : '同一个音箱，试两种口令。'
      : '找到台灯和音箱，选一个试试。';
  return labResult(canvasBox(picture + targets), controls, feedback);
}
function helpers(s) {
  const lost = s.job === 'lost',
    human = s.helper === 'friend',
    vacuum = s.helper === 'bot',
    done = lost ? human : vacuum;
  let drawing = rect(0, 0, 560, 240, lost ? '#f5e3c2' : '#dce6cc') + rect(0, 179, 560, 61, '#d4b58c');
  if (!lost) {
    drawing +=
      icon('bag', 282, 143, 1.4) +
      path(
        'M66 155 Q158 154 209 134 Q280 35 343 120 Q397 164 467 158',
        'none',
        '#91a58c',
        4,
        'stroke-dasharray="6 9"'
      );
    const x = vacuum ? 467 : s.helper === 'detect' ? 202 : 65;
    drawing +=
      '<g class="' +
      (vacuum ? 'vacuum-route' : 'vacuum') +
      '">' +
      at(x, vacuum ? 153 : 150, drawings.bot, 1.55) +
      '</g>';
    if (!vacuum) drawing += [370, 423, 463].map((v, i) => rect(v, 157 + (i % 2) * 8, 9, 6, P.coral, 2)).join('');
    if (human) drawing += icon('kid', 105, 136, 1.5);
  } else {
    drawing +=
      icon('kid', 177, 145, 1.6) +
      rect(342, 145, 120, 10, P.teal, 3) +
      rect(350, 153, 9, 31, P.ink) +
      rect(444, 153, 9, 31, P.ink);
    if (human || s.helper === 'listen') drawing += icon('kid', 254, 145, 1.5);
    if (vacuum) drawing += icon('bot', 280, 172, 1.3);
    drawing += at(
      human ? 280 : 407,
      human ? 115 : 175,
      rect(-16, -8, 32, 16, P.paper, 2) + path('M-11 4 L-3 -3 L2 1 L6 -4 L12 3', 'none', P.teal, 2)
    );
  }
  const feedback = lost
    ? human
      ? '同学先听小雨说，再陪她在桌下找到画。'
      : vacuum
        ? '扫地机继续扫地，小雨还在等人听她说。'
        : '小雨说：“我的画弄丢了，有点着急。”'
    : vacuum
      ? '扫地机绕过书包，纸屑被扫干净了。'
      : human
        ? '同学可以先捡起文具，再让扫地机清扫。'
        : '地上有纸屑，书包挡住了路。';
  return labResult(
    canvasBox(svg(drawing)),
    row('挑任务', [pill('floor', '清理地面', !lost), pill('lost', '找回画纸', lost)]) +
      row('选帮手', [pill('bot', '扫地机器人', vacuum), pill('friend', '同学', human)]) +
      (lost ? buttons(actionButton('listen', '听小雨说')) : ''),
    feedback
  );
}
function mystery(s) {
  const fog = Number(s.fog),
    ball = s.object === 'ball',
    known = fog >= 63;
  const size = 12 + fog * 1.25;
  const cx = ball ? 228 + fog * 0.53 : 264 + fog * 0.12,
    cy = 136 - fog * 0.32;
  const fogLayer =
    '<defs><mask id="mist-window"><rect width="560" height="240" fill="white"/><ellipse cx="' +
    cx +
    '" cy="' +
    cy +
    '" rx="' +
    size +
    '" ry="' +
    size * 0.9 +
    '" fill="black"/></mask></defs><g mask="url(#mist-window)">' +
    rect(0, 0, 560, 240, '#b8d4c8') +
    path('M0 85 Q98 42 189 83 T390 76 T560 56 M0 171 Q99 137 203 164 T425 148 T560 135', 'none', '#d3e5d8', 21) +
    '</g>';
  const drawing = rect(0, 0, 560, 240, '#edd3a6') + icon(s.object, 281, 127, 1.8) + fogLayer;
  const guess = s.guess === 'apple' ? '苹果' : s.guess === 'ball' ? '皮球' : '还不确定';
  return labResult(
    canvasBox(svg(drawing)),
    row('我猜', [
      pill('guess-apple', '苹果', s.guess === 'apple'),
      pill('guess-ball', '皮球', s.guess === 'ball'),
      pill('guess-wait', '还不确定', s.guess === 'wait'),
    ]) +
      '<label class="slider">拨开雾气 <input aria-label="拨开雾气" type="range" min="5" max="100" value="' +
      fog +
      '" data-fog></label>' +
      buttons(actionButton('more', '再拨开一点'), actionButton('new-object', '换一件失物')),
    (s.guess ? '我猜：' + guess + '。 ' : '') +
      (known
        ? ball
          ? '点点看见球纹，改猜皮球。'
          : '点点看见果柄，猜是苹果。'
        : '点点只看见一角红色，暂时猜苹果。')
  );
}
const commandWords = ['请', '打开', '蓝色', '的灯'];
// RMS amplitude in 50 equal intervals of each packaged recording.
const commandWaves = {
  command: [
    0, 0, 7, 13, 11, 16, 8, 3, 2, 1, 47, 56, 20, 4, 6, 46, 75, 20, 32, 50, 22, 5, 3, 5, 42, 33, 4, 13, 4, 9, 29,
    15, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  'command-train': [
    37, 48, 32, 49, 34, 40, 46, 34, 40, 40, 58, 59, 31, 47, 36, 52, 70, 41, 56, 51, 46, 47, 39, 46, 43, 55, 42, 38,
    43, 38, 47, 43, 32, 53, 33, 51, 50, 34, 57, 40, 43, 39, 37, 48, 35, 49, 38, 46, 44, 34,
  ],
  'command-crowd': [
    11, 14, 7, 10, 14, 35, 27, 23, 30, 11, 34, 43, 15, 4, 5, 34, 55, 18, 36, 49, 33, 17, 14, 10, 31, 24, 8, 10, 9,
    10, 21, 17, 32, 36, 16, 9, 10, 13, 7, 3, 2, 2, 7, 5, 22, 24, 7, 8, 21, 27,
  ],
  'command-both': [
    38, 52, 32, 49, 36, 51, 53, 41, 51, 42, 58, 61, 31, 48, 36, 53, 70, 43, 63, 61, 55, 50, 42, 46, 43, 55, 42, 38,
    44, 39, 47, 45, 46, 65, 37, 50, 50, 37, 57, 40, 43, 39, 37, 48, 44, 56, 39, 48, 49, 43,
  ],
};
function commandClip(s) {
  if (s.train && s.crowd) return 'command-both';
  return s.train ? 'command-train' : s.crowd ? 'command-crowd' : 'command';
}
function stationSound(s) {
  const misses = s.train && s.crowd ? [1, 2, 3] : s.train ? [2] : s.crowd ? [1] : [];
  const bars = commandWaves[commandClip(s)]
    .map((amplitude, i) => {
      const h = Math.max(4, amplitude);
      return rect(
        29 + i * 10,
        103 - h / 2,
        6,
        h,
        (s.train || s.crowd) && amplitude > commandWaves.command[i] + 5 ? P.coral : '#6bb8a7',
        3,
        'class="wave-bar"'
      );
    })
    .join('');
  const words = commandWords
    .map(
      (w, i) =>
        '<span data-word="' +
        i +
        '" class="' +
        (s.heard && misses.includes(i) ? 'missing' : '') +
        '">' +
        (s.heard && misses.includes(i) ? '…' : w) +
        '</span>'
    )
    .join('');
  const board =
    canvasBox(
      svg(
        rect(0, 0, 560, 240, '#214b48') +
          textAt(280, 42, '站 台 收 音', 16, '#d3ecdc') +
          bars +
          textAt(
            280,
            187,
            (s.train ? '有列车声' : '无列车声') + '   ·   ' + (s.crowd ? '有人群声' : '无人群声'),
            17,
            P.paper
          )
      )
    ) +
    '<div class="heard"><small>点点听到</small>' +
    (s.heard ? words : '<span>等待播放</span>') +
    '</div>';
  return labResult(
    board,
    row('背景声', [pill('train', '列车声', s.train), pill('crowd', '人群声', s.crowd)]) +
      buttons(actionButton('play-command', '▷ 播放这句口令')),
    s.heard
      ? misses.length
        ? '点点漏听了词。关掉一种背景声，再听一次。'
        : '点点听清了：“请打开蓝色的灯。”'
      : '原句：“请打开蓝色的灯。” 点播放，看看它听到了什么。'
  );
}
const lostThings = [
  ['站台', '蓝色', '水壶'],
  ['站台', '橙色', '水壶'],
  ['站台', '蓝色', '围巾'],
  ['大厅', '蓝色', '水壶'],
  ['大厅', '橙色', '水壶'],
  ['大厅', '蓝色', '围巾'],
];
function requestCards(s) {
  const match = (o) =>
    (!s.where || o[0] === '站台') && (!s.color || o[1] === '蓝色') && (!s.kind || o[2] === '水壶');
  const items = lostThings
    .map(
      (o) =>
        '<div class="object ' +
        (match(o) ? 'match' : 'away') +
        '">' +
        svg(
          '<g style="color:' +
            (o[1] === '蓝色' ? P.blue : P.coral) +
            '">' +
            icon(o[2] === '水壶' ? 'flask' : 'scarf', 48, 37, 1.1) +
            '</g>',
          '0 0 96 76'
        ) +
        '<b>' +
        o[1] +
        o[2] +
        '</b><small>' +
        o[0] +
        '</small></div>'
    )
    .join('');
  return labResult(
    '<div class="object-tray">' + items + '</div>',
    row('增减线索', [
      pill('where', '在站台', s.where),
      pill('color', '蓝色的', s.color),
      pill('kind', '找水壶', s.kind),
    ]),
    (s.where || s.color || s.kind
      ? '“帮我' + (s.where ? '在站台' : '') + '找' + (s.color ? '蓝色的' : '') + (s.kind ? '水壶' : '东西') + '。”'
      : '“帮帮我！”') +
      ' 还有 ' +
      lostThings.filter(match).length +
      ' 件符合。'
  );
}
const claims = [
  ['列车穿进了楼里。', '站点图', '李子坝站与楼房在同一处，轨道通入楼内。', 'check'],
  ['飞鱼坐进驾驶室，当了司机。', '车辆图卡', '车头设有驾驶室。飞鱼司机是故事里的想象角色。', 'make'],
  ['点点说它今天亲自坐过车。', '讲述者卡', '点点在编故事。站点图只能说明地点，不能证明谁去过。', 'unknown'],
];
const answers = { check: '有证据', make: '故事想象', unknown: '不能证实' };
function detective(s) {
  const [line, source, note, key] = claims[s.claim];
  let visual = '';
  if (s.claim === 0)
    visual = svg(
      country('hill') +
        rect(325, 58, 115, 123, '#e6b57d') +
        [0, 1, 2, 3].map((i) => rect(337 + i * 24, 72, 12, 20, P.ink, 2)).join('') +
        rect(325, 103, 115, 30, P.ink) +
        path('M0 145 L560 120', 'none', P.ink, 7) +
        at(
          210,
          117,
          rect(0, -12, 124, 26, P.coral, 9) +
            [0, 1, 2, 3, 4].map((i) => rect(9 + 22 * i, -8, 17, 10, P.mint, 3)).join('')
        )
    );
  else if (s.claim === 1)
    visual = svg(
      rect(0, 0, 560, 240, '#cfdfca') +
        rect(143, 40, 279, 165, P.teal, 20) +
        rect(160, 57, 245, 90, P.mint, 10) +
        path('M158 188 Q267 143 409 187', 'none', P.gold, 9) +
        circle(289, 178, 14, P.ink)
    );
  else visual = svg(rect(0, 0, 560, 240, '#d8e7d3') + icon('robot', 280, 134, 2.2));
  const evidence = s.open
    ? '<div class="evidence">' + visual + '<strong>' + source + '</strong><p>' + note + '</p></div>'
    : '<div class="quote-card"><span>点点的故事</span><q>' +
      line +
      '</q><small>翻开证据卡，看看能确认什么。</small></div>';
  return labResult(
    evidence,
    row(
      '查一句',
      [0, 1, 2].map((v) => pill('claim-' + v, ['穿楼', '飞鱼', '亲自坐车'][v], s.claim === v))
    ) +
      buttons(actionButton('open', '翻开证据卡'), actionButton('story', '▷ 听完整故事')) +
      (s.open
        ? row(
            '我的判断',
            Object.entries(answers).map(([k, v]) => pill(k, v, s.answer === k))
          )
        : ''),
    s.answer ? (s.answer === key ? '你的判断有依据。' + note : '再看看证据卡。它能支持这个判断吗？') : line
  );
}
const artOptions = {
  hero: [
    ['bus', '巴士'],
    ['cable', '缆车'],
  ],
  place: [
    ['river', '江边'],
    ['hill', '山顶'],
  ],
  magic: [
    ['wing', '叶子翅膀'],
    ['balloon', '彩色气球'],
  ],
};
function art(s) {
  const previous = s.previous || (s.compare ? { hero: 'bus', place: 'river', magic: 'wing' } : null);
  const scene = previous
    ? '<div class="diptych"><figure>' +
      artBoard(previous) +
      '<figcaption>换卡前</figcaption></figure><figure>' +
      artBoard(s) +
      '<figcaption>换卡后</figcaption></figure></div>'
    : canvasBox(artBoard(s));
  const opts = Object.entries(artOptions)
    .map(([k, items], i) =>
      row(
        ['主角', '地点', '特别之处'][i],
        items.map(([v, t]) => pill(k + '-' + v, t, s[k] === v))
      )
    )
    .join('');
  return labResult(
    scene,
    opts,
    previous
      ? '对比两幅画，指一指哪处变了。'
      : s.hero && s.place && s.magic
        ? '三张图卡齐了！只换一张，看变化。'
        : '点一张图卡，把你的想法加进画里。'
  );
}
const inviteFields = [
  ['theme', '展览主题', '会飞的山城巴士'],
  ['address', '家庭门牌', '云朵巷 · 星星号（虚构）'],
  ['phone', '联系电话', '示例号码 000–0000'],
  ['photo', '同学照片', '示意头像'],
];
function invite(s) {
  const masked = s.masked || [],
    priv = ['address', 'phone', 'photo'],
    safe = priv.every((k) => masked.includes(k));
  const fields = inviteFields
    .map(
      ([key, label, value]) =>
        '<div><small>' +
        label +
        '</small><strong class="' +
        (masked.includes(key) ? 'redacted' : '') +
        '">' +
        (masked.includes(key)
          ? '已遮住'
          : key === 'photo'
            ? svg(icon('kid', 20, 21, 0.65), '0 0 40 42') + value
            : value) +
        '</strong></div>'
    )
    .join('');
  return labResult(
    '<div class="invitation"><small>' +
      (s.preview ? '访客看到的邀请函' : '虚构资料 · 编辑邀请函') +
      '</small><h3>山城小画展</h3><div class="invite-fields">' +
      fields +
      '</div></div>',
    s.preview
      ? buttons(actionButton('preview', '返回修改'))
      : row(
          '点选遮住',
          inviteFields.map(([k, l]) => pill('mask-' + k, l, masked.includes(k)))
        ) + buttons(actionButton('preview', '打开访客预览')),
    s.preview
      ? safe
        ? masked.includes('theme')
          ? '隐私保护好了。要让访客知道展什么，可以留下主题。'
          : '访客知道展览主题，私人信息都已遮住。'
        : '访客还能看到私人信息。返回找找哪里需要遮住。'
      : '遮盖前先想想，陌生人需要知道这一项吗？'
  );
}
const situations = [
  [
    '点点说八点开馆。你会怎样告诉访客？',
    '门口海报写着：今天上午九点开馆。',
    ['直接转告八点', '核对海报，说九点'],
    1,
    '按门口的海报告诉访客九点来。',
  ],
  [
    '同学的画真漂亮，可以直接挂起来吗？',
    '作者在旁边，还没有答应展出。',
    ['先问本人愿不愿意', '直接把画贴出去'],
    0,
    '问过作者，得到同意后再展示。',
  ],
  [
    '屏幕上出现让你不舒服的内容。怎么办？',
    '你可以关掉页面。老师就在你身边。',
    ['继续盯着看', '停下来，找大人'],
    1,
    '先停下来，再告诉可信任的大人。',
  ],
];
const promises = [
  ['check', '🔎', '先查证'],
  ['ask', '✋', '先问同意'],
  ['help', '♥', '不舒服就求助'],
];
function galleryEvidence(s) {
  const back = rect(0, 0, 380, 110, '#e0e9d3', 10);
  let scene;
  if (s.caseId === 0) {
    const hand = s.evidence ? 'M175 54 L150 54' : 'M175 54 L154 68';
    scene =
      circle(175, 54, 41, P.paper) +
      circle(175, 54, 35, '#f0dfb9') +
      path('M175 54 V28', 'none', P.ink, 3) +
      path(hand, 'none', P.coral, 6) +
      circle(175, 54, 4, P.ink) +
      textAt(267, 61, s.evidence ? '09:00' : '08:00', 26);
  } else if (s.caseId === 1) {
    scene =
      icon('kid', 85, 65, 1.25) +
      icon('kid', 292, 65, 1.25) +
      rect(134, 21, 104, 70, P.teal, 4) +
      rect(140, 27, 92, 58, P.paper, 2) +
      path('M144 81 L170 49 L189 66 L203 50 L226 81Z', P.mint) +
      circle(209, 39, 7, P.gold) +
      textAt(267, 37, s.pick === 0 ? '好呀！' : s.evidence ? '可以吗？' : '？', 18);
  } else {
    scene =
      rect(82, 19, 99, 69, P.ink, 5) +
      rect(89, 26, 85, 49, s.pick === 1 ? '#44605a' : P.paper, 2) +
      textAt(131, 61, s.pick === 1 ? '已关闭' : '？', 20, s.pick === 1 ? P.paper : P.coral) +
      icon('kid', 245, 63, 1.2) +
      (s.evidence ? icon('kid', 295, 56, 1.6) : '');
  }
  return '<div class="case-art">' + svg(back + scene, '0 0 380 110') + '</div>';
}
function gallery(s) {
  if (s.pledge) {
    const selected = s.rules || [];
    return labResult(
      '<div class="pledge"><small>山城小画展</small><h3>我们班的 AI 公约</h3><div>' +
        promises
          .map(
            ([k, i, t]) =>
              '<span class="' +
              (selected.includes(k) ? 'signed' : 'empty') +
              '">' +
              (selected.includes(k) ? i + ' ' + t : '待贴图标') +
              '</span>'
          )
          .join('') +
        '</div></div>',
      row(
        '贴上约定',
        promises.map(([k, i, t]) => pill('sign-' + k, i + ' ' + t, selected.includes(k)))
      ),
      selected.length === 3 ? '三条公约拼好了！选一条，用自己的话讲给访客听。' : '每贴一条，请举一个用得上的例子。'
    );
  }
  const [question, evidence, choices, correct, why] = situations[s.caseId];
  const done = s.pick === correct;
  return labResult(
    '<div class="case-note"><small>开馆事件 ' +
      (s.caseId + 1) +
      ' / 3</small><h3>' +
      question +
      '</h3>' +
      galleryEvidence(s) +
      (s.evidence
        ? '<div class="case-evidence">' + evidence + '</div>'
        : '<div class="case-evidence folded">现场线索还没翻开</div>') +
      (done ? '<strong>✓ ' + why + '</strong>' : '') +
      '</div>',
    buttons(actionButton('evidence', '看看现场线索')) +
      (s.evidence ? buttons(...choices.map((v, i) => pill('pick-' + i, v, s.pick === i))) : '') +
      (done ? buttons(actionButton('advance', s.caseId === 2 ? '拼班级公约' : '处理下一件事')) : ''),
    s.pick == null ? '先看看现场，再决定怎么办。' : done ? why : '再想想，这样能保护同学或核对消息吗？'
  );
}
const labs = [campus, helpers, mystery, stationSound, requestCards, detective, art, drawLab, invite, gallery];
function initialLab(i) {
  return [
    { device: null },
    { job: 'floor' },
    { object: 'ball', fog: 5 },
    {},
    {},
    { claim: 0, open: false },
    {},
    { base: 'cable', tool: 'pen', color: P.coral, marks: [] },
    { masked: [] },
    { caseId: 0, rules: [] },
  ][i];
}
function toggleIn(list, v) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}
function applyAction(i, s, a) {
  if (i === 0) {
    if (a === 'lamp' || a === 'speaker') Object.assign(s, { device: a, lit: false, heard: '' });
    if (a === 'switch') s.lit = !s.lit;
    if (a === 'light' || a === 'music') {
      s.heard = a;
      if (a === 'light') s.lit = true;
      playClip(a, a === 'music' ? () => playClip('melody') : null);
    }
  } else if (i === 1) {
    if (a === 'lost' || a === 'floor') {
      s.job = a;
      s.helper = '';
      if (a === 'lost') playClip('lost');
    } else if (a === 'listen') playClip('lost');
    else s.helper = a;
  } else if (i === 2) {
    if (a.startsWith('guess-')) s.guess = a.slice(6);
    if (a === 'more') s.fog = Math.min(100, s.fog + 24);
    if (a === 'new-object')
      Object.assign(s, { object: s.object === 'ball' ? 'apple' : 'ball', fog: 5, guess: '' });
  } else if (i === 3) {
    if (a === 'train' || a === 'crowd') {
      s[a] = !s[a];
      s.heard = false;
    }
    if (a === 'play-command') {
      s.heard = true;
      playCommand(s);
    }
  } else if (i === 4) {
    s[a] = !s[a];
  } else if (i === 5) {
    if (a.startsWith('claim-')) Object.assign(s, { claim: +a.slice(6), open: false, answer: null });
    else if (a === 'open') s.open = true;
    else if (a === 'story') playClip('story');
    else s.answer = a;
  } else if (i === 6) {
    const [key, v] = a.split('-');
    if (s[key] !== v && s.hero && s.place && s.magic)
      s.previous = { hero: s.hero, place: s.place, magic: s.magic };
    s[key] = v;
  } else if (i === 7) {
    applyDraw(s, a);
  } else if (i === 8) {
    if (a === 'preview') s.preview = !s.preview;
    else s.masked = toggleIn(s.masked, a.slice(5));
  } else if (i === 9) {
    if (a === 'evidence') s.evidence = true;
    if (a.startsWith('pick-')) s.pick = +a.slice(5);
    if (a === 'advance') {
      if (s.caseId === 2) s.pledge = true;
      else Object.assign(s, { caseId: s.caseId + 1, evidence: false, pick: null });
    }
    if (a.startsWith('sign-')) s.rules = toggleIn(s.rules, a.slice(5));
  }
}
