// Small scalable teaching diagrams can change independently of the story artwork.
const P = {
  ink: '#193f3b',
  teal: '#27867b',
  mint: '#b6dad0',
  gold: '#f1be55',
  coral: '#e5744d',
  paper: '#fff4d9',
  blue: '#5986a1',
};
function svg(body, box = '0 0 560 240', attrs = '') {
  return (
    '<svg viewBox="' +
    box +
    '" aria-hidden="true" preserveAspectRatio="xMidYMid meet" ' +
    attrs +
    '>' +
    body +
    '</svg>'
  );
}
function at(x, y, body, scale = 1) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + body + '</g>';
}
function rect(x, y, w, h, fill, rx = 0, extra = '') {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    rx +
    '" fill="' +
    fill +
    '" ' +
    extra +
    '/>'
  );
}
function circle(x, y, r, fill) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
}
function path(d, fill, stroke = 'none', width = 0, extra = '') {
  return (
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '" stroke-linecap="round" stroke-linejoin="round" ' +
    extra +
    '/>'
  );
}
function textAt(x, y, t, size = 18, fill = P.ink) {
  return (
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" fill="' +
    fill +
    '" text-anchor="middle" font-family="sans-serif" font-weight="700">' +
    t +
    '</text>'
  );
}
const drawings = {
  lamp:
    rect(-23, 20, 47, 7, P.ink, 4) +
    path('M-4 21 L7 -8 L-8 -22', 'none', P.teal, 5) +
    path('M-18 -27 Q-4 -34 7 -13 L-32 -13 Z', P.teal) +
    circle(-13, -12, 4, P.gold),
  speaker:
    rect(-22, -23, 44, 49, P.teal, 11) +
    rect(-16, -17, 32, 9, P.mint, 5) +
    [0, 1, 2].map((i) => [-9, 0, 9].map((x) => circle(x, -1 + i * 8, 2, P.paper)).join('')).join(''),
  bot:
    rect(-21, -1, 42, 6, P.ink, 3) +
    rect(-24, -13, 48, 16, P.teal, 8) +
    rect(-7, -19, 14, 8, P.gold, 4) +
    circle(12, -7, 2, P.paper),
  bag:
    rect(-14, -20, 28, 45, P.coral, 9) +
    path('M-8 -17 Q-9 -33 4 -27 L8 -19', 'none', P.ink, 3) +
    rect(-22, -4, 44, 30, P.gold, 8) +
    rect(-12, 5, 24, 11, P.coral, 3),
  flask:
    rect(-11, -23, 22, 8, 'currentColor', 3) +
    rect(-14, -15, 28, 43, 'currentColor', 8) +
    rect(-8, -9, 6, 24, P.paper, 3),
  scarf: path('M-24 -20 L12 -20 L24 20 L5 26 L-4 -7 L-24 -7Z', 'currentColor'),
  lampLit: path('M-29 -10 L-53 22 L7 22 L0 -10Z', '#fbe29a'),
  note: path('M-15 8 V-18 L11 -24 V1', 'none', P.teal, 5) + circle(-21, 10, 7, P.coral) + circle(6, 4, 7, P.coral),
  apple:
    path(
      'M0 -27 Q-16 -40 -31 -22 Q-47 -1 -23 32 Q-11 43 0 34 Q15 43 26 26 Q45 -4 25 -24 Q14 -36 0 -27Z',
      '#e6694b'
    ) +
    path('M0 -26 Q2 -43 12 -48', 'none', P.ink, 5) +
    path('M4 -37 Q-8 -55 -20 -45 Q-14 -32 4 -37', P.teal),
  ball: circle(0, 0, 38, '#e6694b') + path('M-33 -17 Q4 0 30 22 M-10 -36 Q11 -7 -8 36', 'none', '#f7cb91', 5),
  bus:
    rect(-48, -22, 96, 42, P.coral, 8) +
    rect(-40, -15, 20, 16, P.mint, 2) +
    rect(-15, -15, 20, 16, P.mint, 2) +
    rect(11, -15, 22, 16, P.mint, 2) +
    circle(-27, 21, 8, P.ink) +
    circle(27, 21, 8, P.ink),
  cable:
    path('M0 -19 V-33 L9 -39', 'none', P.ink, 3) +
    rect(-32, -19, 64, 40, P.gold, 9) +
    rect(-25, -12, 21, 18, P.mint, 3) +
    rect(2, -12, 21, 18, P.mint, 3),
  wing:
    path('M-5 -12 Q-60 -74 -72 -48 Q-73 -7 -5 -4Z', P.teal) +
    path('M4 -12 Q49 -64 72 -45 Q63 -10 4 -4Z', '#6ea779'),
  balloon: [
    [-22, -40, P.coral],
    [0, -56, P.gold],
    [22, -40, P.blue],
  ]
    .map(([x, y, c]) => path('M' + x + ' ' + y + ' L0 -10', 'none', P.ink, 2) + circle(x, y, 12, c))
    .join(''),
  star: path('M0 -20 L6 -6 L21 -5 L10 5 L13 21 L0 13 L-14 21 L-10 5 L-22 -5 L-6 -7Z', P.gold),
  flower:
    [0, 1, 2, 3, 4].map((i) => circle(Math.sin(i * 1.256) * 11, Math.cos(i * 1.256) * 11, 9, P.coral)).join('') +
    circle(0, 0, 7, P.gold),
  kid:
    circle(0, -8, 13, '#e8b98b') +
    path('M-14 -11 Q-16 -31 3 -25 Q18 -23 14 -11 L6 -18 L-1 -11Z', P.ink) +
    path('M-23 29 Q-18 1 0 4 Q22 1 24 29Z', P.coral),
  robot:
    rect(-22, -22, 44, 41, P.paper, 11) +
    rect(-16, -15, 32, 22, P.ink, 7) +
    circle(-7, -4, 3, P.gold) +
    circle(7, -4, 3, P.gold) +
    path('M0 -22 V-31', 'none', P.teal, 3) +
    circle(0, -32, 4, P.coral) +
    rect(-14, 18, 28, 8, P.teal, 4),
};
const icon = (name, x = 0, y = 0, scale = 1) => at(x, y, drawings[name] || '', scale);
function country(place) {
  let b = rect(0, 0, 560, 240, '#f9e9c6') + circle(457, 47, 26, '#edbb68');
  if (place === 'hill')
    return (
      b +
      path('M0 174 L105 57 L190 142 L279 35 L440 163 L495 81 L560 147 V240 H0Z', '#92b8a8') +
      path('M0 202 Q101 123 193 170 T364 145 T560 132 V240 H0Z', '#4f907d')
    );
  if (place === 'river')
    return (
      b +
      path('M0 162 Q113 72 229 136 T415 112 T560 102 V240 H0Z', '#9cbca5') +
      path('M0 184 Q127 154 255 176 T560 157 V240 H0Z', '#6ba99d') +
      path('M0 188 Q151 178 222 193 T520 185', 'none', '#c7e0c9', 4)
    );
  return b + path('M0 182 Q150 169 279 182 T560 173 V240 H0Z', '#e6d5ad');
}
function artBoard(s) {
  let b = country(s.place);
  if (s.magic) b += icon(s.magic, 283, 142, 1.5);
  if (s.hero) b += icon(s.hero, 283, 145, 1.5);
  return svg(b);
}
function sketch(base) {
  const line = (d, w = 3) => path(d, 'none', '#688c83', w);
  let b =
    rect(0, 0, 560, 240, '#fff3d3') +
    circle(459, 52, 21, '#f4c779') +
    line('M0 135 Q63 74 117 126 Q195 55 256 123 Q359 60 431 127 Q514 76 560 119', 2);
  if (base === 'bridge')
    b +=
      line('M0 170 H560 M75 169 Q267 -25 469 169 M76 169 Q270 -6 468 169', 5) +
      [127, 170, 220, 270, 320, 372, 415]
        .map((x, i) => line('M' + x + ' ' + [130, 105, 91, 84, 91, 106, 132][i] + ' V169', 3))
        .join('') +
      line('M0 205 Q130 191 242 205 T560 199');
  else
    b +=
      line('M-8 119 L570 18', 4) +
      at(252, 120, drawings.cable, 1.45) +
      line('M16 212 Q126 187 216 204 T550 197', 2);
  return b;
}
function pill(action, label, active = false) {
  return (
    '<button type="button" data-act="' +
    action +
    '" aria-pressed="' +
    !!active +
    '" class="choice' +
    (active ? ' chosen' : '') +
    '">' +
    label +
    '</button>'
  );
}
function actionButton(action, label) {
  return '<button type="button" data-act="' + action + '" class="action">' + label + '</button>';
}
function buttons(...parts) {
  return '<div class="options">' + parts.join('') + '</div>';
}
function row(label, options) {
  return '<div class="option-row"><strong>' + label + '</strong>' + buttons(...options) + '</div>';
}
function canvasBox(body) {
  return '<div class="diagram">' + body + '</div>';
}
function labResult(scene, controls, feedback) {
  return { scene, controls, feedback };
}
function lessonGraphic(i) {
  return 'assets/scene-' + String(i + 1).padStart(2, '0') + '.webp';
}
