// Freestanding paper silhouettes. Keep the central fold clear for the teacher.
const box = (...args) => ['box', ...args];
const rod = (...args) => ['rod', ...args];
const card = (id, parts) => ({ id: 'a' + id, version: 1, kind: 'prop', parts });
const ink = '#214255',
  cream = '#ffeab4';
function ridge(x, y, z, r, color) {
  return ['tri', x - r, 0, z, x + r, 0, z, x, y, z, color];
}
function hills(evening) {
  const sky = evening ? '#8275a2' : '#709eb5';
  return card(evening ? 13 : 12, [
    rod(-1.85, 3.96, -0.16, -1.85, 3.96, -0.1, 0.95, evening ? '#ffb667' : '#fa816b'),
    ridge(-0.5, 4.7, 0, 3.2, sky),
    ridge(1.2, 3.25, 0.03, 2.5, '#5d878e'),
    ['tri', -1.34, 3.46, 0.06, 0.34, 3.46, 0.06, -0.5, 4.7, 0.06, '#fff9ee'],
    ...[-1.05, -0.5, 0.02].map((x) => [
      'tri',
      x - 0.25,
      3.49,
      0.07,
      x,
      3.09,
      0.07,
      x + 0.25,
      3.49,
      0.07,
      '#fff9ee',
    ]),
    ...[-2.7, 1.7, 2.4].map((x, i) => box(x, 3.55 - i * 0.24, 0.1, 1.45, 0.095, 0.08, cream)),
    ridge(-1.45, 2.66, 0.13, 2.25, '#307674'),
    ridge(1.4, 2.3, 0.16, 2.3, '#48978b'),
    box(0, 0.53, 0.2, 7.4, 1.06, 0.09, '#396268'),
  ]);
}
function temple() {
  const parts = [box(0, 0.32, 0, 6.8, 0.64, 0.25, ink), rod(0.85, 0, 0, 0.85, 5.45, 0, 0.07, cream)];
  for (let i = 0; i < 3; i++) {
    const r = 2.15 - i * 0.33,
      y = 0.6 + i * 1.26;
    parts.push(
      box(0.85, y + 0.5, 0, r * 1.22, 1, 0.43, '#bb5040'),
      box(0.85, y + 0.49, 0.23, r * 0.93, 0.52, 0.04, cream),
      ...[-1, 0, 1].map((k) => box(0.85 + k * r * 0.29, y + 0.5, 0.28, 0.09, 0.72, 0.09, '#964437')),
      box(0.85, y + 1, 0.28, r * 2, 0.15, 0.14, ink),
      ['tri', 0.85 - r, y + 1, 0.29, 0.85 + r, y + 1, 0.29, 0.85, y + 1.88, 0.29, '#32596a'],
      box(0.85, y + 0.87, 0.28, r * 2, 0.07, 0.1, '#ebad57'),
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = -2.9 + i * 0.76,
      y = 2.75 + i * 0.56;
    parts.push(
      box(x, y / 2, 0, 0.12, y, 0.12, '#775349'),
      ...[0, 1, 2].map((j) => [
        'tri',
        x - 0.75,
        y - 1.8 + j * 0.51,
        0.12,
        x + 0.75,
        y - 1.8 + j * 0.51,
        0.12,
        x,
        y - 0.48 + j * 0.51,
        0.12,
        j % 2 ? '#36776b' : '#275c5d',
      ]),
    );
  }
  return card(14, parts);
}
function city(side, night) {
  const parts = [box(0, 0.24, 0, 7.25, 0.48, 0.25, ink)];
  const hues = night ? ['#36506f', '#67597d', '#33617a'] : ['#497489', '#548f99', '#355568'];
  if (side > 0) parts.push(rod(-1.6, 3.86, -0.22, -1.6, 3.86, -0.14, 1.15, night ? '#ffce7b' : '#ff8c59'));
  const heights = side > 0 ? [2.6, 1.95, 2.43, 4.3, 3.2] : [2.6, 4.38, 3.3, 2.56, 3.65];
  heights.forEach((h, i) => {
    const x = (i - 2) * 1.44,
      z = 0.07 * (i % 2);
    parts.push(
      box(x, h / 2, z, 1.38, h, 0.18, hues[i % 3]),
      box(x - 0.55, h / 2, z + 0.1, 0.21, h, 0.08, '#83b3bb'),
      box(x, h + 0.07, z, 1.07, 0.14, 0.15, ink),
    );
    if (h > 4)
      parts.push(box(x, h + 0.32, z, 0.56, 0.58, 0.13, ink), box(x, h + 0.66, z, 0.07, 0.94, 0.07, cream));
    for (let j = 0; j < Math.floor(h / 0.48) - 1; j++)
      parts.push(
        box(
          x + 0.11,
          h - 0.31 - j * 0.48,
          z + 0.16,
          0.86,
          0.16,
          0.05,
          (j + i) % 3 === 0 ? cream : night ? '#f29963' : '#afd9db',
        ),
      );
  });
  return card(15 + (side > 0 ? 1 : 0) + (night ? 2 : 0), parts);
}
function blossom(autumn) {
  const colors = autumn
    ? ['#b94332', '#ef743d', '#ffad47', '#ffd66e']
    : ['#d75976', '#f88398', '#ffb2bb', '#ffe0dc'];
  const parts = [rod(0, 0, 0, -0.18, 2.8, 0, 0.13, '#604138')];
  for (const [x, y, z] of [
    [-1, 2.5, 0],
    [0.86, 2.8, 0.12],
    [0.28, 3.42, -0.1],
    [-0.62, 3.24, 0.05],
    [0, 2.35, 0.22],
  ]) {
    parts.push(rod(-0.1, 1.3, 0, x, y, z, 0.078, '#70483e'));
    for (let i = 0; i < 5; i++) {
      const a = x + Math.sin(i * 2.4) * 0.41,
        b = y + Math.cos(i * 2.4) * 0.34;
      parts.push(rod(a, b, z - 0.2, a, b, z + 0.18 + i * 0.057, 0.46 - i * 0.046, colors[Math.min(i, 3)]));
    }
  }
  return card(autumn ? 20 : 19, parts);
}
const seasons = [blossom(false), blossom(true)];
const views = [
  hills(false),
  hills(true),
  temple(),
  city(-1, false),
  city(1, false),
  city(-1, true),
  city(1, true),
];
export function setPieces(p, ja) {
  const dusk = ja ? [7, 8, 13, 16].includes(p.no) : [5, 6, 9, 10].includes(p.no);
  const urban = !ja || [3, 8, 9, 13].includes(p.no);
  const pair = urban ? views.slice(dusk ? 5 : 3) : [views[+dusk], views[2]];
  const scene = pair
    .slice(0, 2)
    .map((asset, i) => [asset, i ? 3.85 : -3.85, -4.38, 7.45, p.length > 600 && !i ? 3.2 : 5.5, 1, i ? -0.035 : 0.035]);
  if (ja && !urban) scene.push([seasons[+dusk], 7.05, -1.7, 2.28, 3.6, 1.5, -0.1]);
  return [
    ...scene,
    ...p.stage.map((row) => {
      const [name, x, z, w, h, d, a, id] = row;
      if (ja && !urban && /乌桕树|山茶花树/.test(name))
        return [seasons[+dusk], -7, -1.81, 2.75, 4.15, 1.6, 0.13];
      if (!id && z < -1.9 && w > 2.3) return [name, x, z, w, h * 0.83, d, a];
      return row;
    }),
  ];
}
