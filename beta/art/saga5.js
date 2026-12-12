// Saga episodes 19-21 (2026-12-12): Hanukkah on the island, a ghast in the fire world, piglins in the fire world.
// Same voxel engine, same saga island and fire world, same hero and dog (Charlie). Original block art only.
// Usage: node art/saga5.js [s19|s20|s21] [page]  -> writes art/s19/p{n}-{base|reveal}-{wide|tall}.svg
const T = require('./stories.js');
const { renderAll, P } = T;
const A = require('./saga.js');
const { hero, outdoor2, fireWorld, mobber2, iconBubble, poof, hmSaga, CAVE_VIEW } = A;
const { ITEMS: ICONS } = require('./items.js');

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const VIEW = { wide: { s: 54, cx: 848, cy: 40 }, tall: { s: 46, cx: 540, cy: 300 } };
const FIRE_VIEW = { wide: { s: 56, cx: 800, cy: 60 }, tall: { s: 44, cx: 500, cy: 300 } };
const GOLD = '#F2C94C', GOLD2 = '#FFE58A', GOLD3 = '#C08E22';

/* ---------- the hero, plus what he holds or wears only in these episodes ---------- */
function heroX(S, G, p) { const q = Object.assign({}, p); const extra = p.hold3; if (extra) { q.arms = 'up'; delete q.hold; } if (p.ghelmet) delete q.helmet;
  hero(S, G, q);
  const ox = p.x, oy = p.y, z0 = (p.z != null ? p.z : G(ox, oy)), u = p.scale || 0.44, k = ox + oy + 1.2 + 0.06; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.9, fr: 0.78 }, o || {}));
  if (p.ghelmet) B(-0.95, -0.35, 12.0, 4.1, 5.1, 2.4, GOLD, { top: GOLD2, decR: [[0, 0, 5.1 * u, 0.5 * u, GOLD3]] });
  if (extra === 'latke') { B(0.4, 3.8, 13.0, 2.6, 2.6, 0.7, '#C98A3E', { top: '#E3B06A', decT: [[0.3 * u, 0.5 * u, 0.4 * u, 0.4 * u, '#9A5E2A'], [1.4 * u, 1.3 * u, 0.4 * u, 0.4 * u, '#9A5E2A']] }); }
  if (extra === 'tear') { B(0.6, 4.4, 13.0, 2.0, 2.0, 2.4, '#8CCDEB', { top: '#E9F6FB', decR: [[0.4 * u, 1.2 * u, 0.5 * u, 0.6 * u, '#FFFFFF']] }); B(1.1, 4.9, 15.4, 1.0, 1.0, 1.0, '#B4E0F2', { top: '#FFFFFF' }); }
  if (extra === 'potion') { B(0.7, 4.4, 12.8, 2.0, 2.0, 2.2, '#F2843A', { top: '#F6A45A', op: 0.95 }); B(1.2, 4.9, 15.0, 1.0, 1.0, 1.0, '#D9E4EC'); B(1.3, 5.0, 16.0, 0.8, 0.8, 0.6, '#8A5A2E'); }
  if (extra === 'gold') { B(0.4, 4.0, 13.0, 2.8, 1.6, 1.1, GOLD, { top: GOLD2 }); }
}
const dogX = (S, G, d) => { if (d) mobber2(S, G, Object.assign({ kind: 'dog' }, d)); };

/* a speech bubble with a row of item icons, or of letter tiles */
const LETTERS = { // 5x7 pixel letters for the sevivon
  'נ': ['.XX..', '..X..', '..X..', '..X..', '..X..', '..X..', 'XXX..'],
  'ג': ['.XX..', '..X..', '..X..', '..X..', '.XX..', 'X.X..', 'X.X..'],
  'ה': ['XXXX.', '...X.', '...X.', 'X..X.', 'X..X.', 'X..X.', 'X..X.'],
  'פ': ['XXXX.', 'X..X.', 'XX.X.', '...X.', '...X.', '...X.', 'XXXX.'] };
function rowBubble(at, cells) { return (v) => { const [px, py] = P(v, at[0], at[1], at[2]); const s = v.s / 27; const n = cells.length;
  const W = (40 + n * 70) * s, H = 110 * s, bx = Math.max(16 * s, Math.min(v.W - W - 16 * s, px - W / 2)), by = Math.min(v.H - H / 2 - 16 * s, py + 110 * s);
  let g = `<g><circle cx="${(px + 10 * s).toFixed(0)}" cy="${(py + 22 * s).toFixed(0)}" r="${7 * s}" fill="#FFF8EA"/><circle cx="${(px + 6 * s).toFixed(0)}" cy="${(py + 46 * s).toFixed(0)}" r="${10 * s}" fill="#FFF8EA"/>`;
  g += `<rect x="${bx.toFixed(0)}" y="${(by - H / 2).toFixed(0)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" rx="${22 * s}" fill="#FFF8EA" stroke="#E7D9BC" stroke-width="${3 * s}"/>`;
  cells.forEach((c, i) => { const cx = bx + (55 + i * 70) * s, cy = by;
    g += `<rect x="${(cx - 30 * s).toFixed(0)}" y="${(cy - 30 * s).toFixed(0)}" width="${60 * s}" height="${60 * s}" rx="${6 * s}" fill="${c.letter ? '#3D6FB0' : '#D9CDB4'}" stroke="${c.letter ? '#2E5A94' : '#B8A888'}" stroke-width="${2 * s}"/>`;
    if (c.letter) { const q = 6.4 * s; LETTERS[c.letter].forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g += `<rect x="${(cx - 2.5 * q + x * q).toFixed(1)}" y="${(cy - 3.5 * q + y * q).toFixed(1)}" width="${(q + 0.4).toFixed(1)}" height="${(q + 0.4).toFixed(1)}" fill="#F2C94C"/>`; })); }
    else { const q = 3.4 * s; ICONS[c.icon].forEach((r, y) => r.forEach((col, x) => { if (col) g += `<rect x="${(cx - 8 * q + x * q).toFixed(1)}" y="${(cy - 8 * q + y * q).toFixed(1)}" width="${(q + 0.4).toFixed(1)}" height="${(q + 0.4).toFixed(1)}" fill="${col}"/>`; })); } });
  return g + '</g>'; }; }

/* ---------- episode 19: Hanukkah ---------- */
// a hanukkiah built of blocks: a stone foot, a gold stem and bar, eight candles in a row and the shamash raised in the middle.
// lit = how many of the eight are burning (the shamash burns whenever any does); candles: false = empty holders
const MEN = [14.4, 9.0];
function hanukkiah(S, G, o) { const [x, y] = MEN; const z = G(x, y); let n = 0; const sort = () => x + y + 2 + (n++) * 0.001;
  S.box(x - 0.4, y - 0.4, z, 1.8, 1.8, 0.5, '#8F8C97', { nojit: true, top: '#A9A6B0', sort: x + y + 1 });
  S.box(x + 0.25, y + 0.25, z + 0.5, 0.5, 0.5, 1.7, GOLD, { nojit: true, top: GOLD2, sort: sort() });
  const bar = (h) => S.box(x + 0.15, y - 3.4, z + h, 0.7, 7.8, 0.35, GOLD, { nojit: true, top: GOLD2, decL: [[0, 0.05, 7.8, 0.1, GOLD3]], sort: x + y + 1.9 });
  bar(2.2);
  const slots = [-3.2, -2.4, -1.6, -0.8, 1.2, 2.0, 2.8, 3.6]; // along y; the shamash stands at y + 0.2
  const lit = o.lit || 0;
  const candle = (cy, h, on, col) => { S.box(x + 0.22, cy - 0.1, z + h - 0.18, 0.56, 0.56, 0.18, GOLD3, { nojit: true, top: GOLD, sort: sort() });
    if (o.candles !== false) { S.box(x + 0.32, cy, z + h, 0.36, 0.36, 0.8, col, { nojit: true, top: '#FFFFFF', sort: sort() });
      if (on) { S.box(x + 0.36, cy + 0.04, z + h + 0.8, 0.28, 0.28, 0.34, '#F2843A', { nojit: true, top: '#FFD27A', fl: 1.1, fr: 1, sort: sort() }); S.box(x + 0.42, cy + 0.1, z + h + 1.14, 0.16, 0.16, 0.2, '#FFF2C4', { nojit: true, fl: 1.1, fr: 1, sort: sort() }); } }
  };
  candle(y + 0.2, 3.4, lit > 0, '#FFFFFF');
  S.box(x + 0.3, y + 0.3, z + 2.55, 0.4, 0.4, 0.7, GOLD, { nojit: true, top: GOLD2, sort: sort() });
  slots.forEach((dy, i) => candle(y + dy, 2.7, (7 - i) < lit, i % 2 ? '#9CC9E6' : '#FFFFFF')); // light from the right end first
  if (lit) b19glow = true; }
let b19glow = false;
const MGLOW = (r, col) => [MEN[0] + 0.5, MEN[1] + 0.2, 3.4, r, col || '#FFD27A'];
// the furnace from episode 16, on the same spot
const FURN = [14, 13.6];
function oven(S, G) { const [x, y] = FURN; const z = G(x, y); const k = 1.4, sc = (d) => d.map(([u, v, w, h, c]) => [u * k, v * k, w * k, h * k, c]);
  S.box(x - 0.2, y - 0.2, z, k, k, k, '#77747F', { nojit: true, decR: sc([[0.18, 0.12, 0.64, 0.4, '#F2A541'], [0.26, 0.18, 0.48, 0.18, '#FFD27A'], [0.12, 0.64, 0.76, 0.1, '#5A5862'], [0.12, 0.8, 0.76, 0.08, '#5A5862']]), top: '#8F8C97', decT: sc([[0.2, 0.2, 0.6, 0.6, '#5A5862']]), sort: x + y + 1.3 }); }
function latkes(S, G, n) { const x = 12.0, y = 14.6, z = G(x, y); S.box(x, y, z, 1.6, 1.6, 0.12, '#E9E2CF', { nojit: true, top: '#FFFFFF', sort: x + y + 1.2 });
  [[0.2, 0.2, 0], [0.8, 0.3, 0], [0.4, 0.8, 0], [0.5, 0.45, 0.16]].slice(0, n).forEach(([a, b, c], i) => S.box(x + a, y + b, z + 0.12 + c, 0.7, 0.7, 0.16, '#C98A3E', { nojit: true, top: '#E3B06A', decT: [[0.2, 0.3, 0.12, 0.12, '#9A5E2A']], sort: x + y + 1.3 + i * 0.01 })); }
// a sevivon: a blue block on a point, with a little wooden handle; spinning = light streaks round it
function sevivon(S, G, spin) { const [x, y] = SEV; z = G(x, y); let n = 0; const so = () => x + y + 1.5 + (n++) * 0.001;
  S.box(x + 0.3, y + 0.3, z, 0.2, 0.2, 0.2, '#2E5A94', { nojit: true, sort: so() }); S.box(x + 0.15, y + 0.15, z + 0.2, 0.5, 0.5, 0.25, '#2E5A94', { nojit: true, sort: so() });
  S.box(x - 0.1, y - 0.1, z + 0.45, 1.0, 1.0, 0.9, '#3D6FB0', { nojit: true, top: '#5B93F5', decR: [[0.3, 0.2, 0.1, 0.5, GOLD], [0.15, 0.62, 0.25, 0.08, GOLD], [0.15, 0.2, 0.25, 0.08, GOLD]], decL: [[0.2, 0.2, 0.6, 0.08, GOLD], [0.7, 0.2, 0.1, 0.6, GOLD]], sort: so() });
  S.box(x + 0.32, y + 0.32, z + 1.35, 0.16, 0.16, 0.5, '#7A4E2B', { nojit: true, sort: so() });
  if (spin) [[-0.6, 0.4, 0.7], [1.2, -0.3, 1.0], [0.6, 1.3, 0.5], [-0.2, -0.6, 1.2]].forEach(([a, b, c], i) => S.box(x + a, y + b, z + c, i % 2 ? 0.7 : 0.16, i % 2 ? 0.16 : 0.7, 0.1, '#FFFFFF', { nojit: true, op: 0.7, sort: x + y + 3 + i * 0.01 })); }
function blocksPile(S, G) { const x = 12.6, y = 10.2, z = G(x, y);
  [[0, 0, 0, GOLD], [0.6, 0.2, 0, '#8F8C97'], [0.2, 0.7, 0, GOLD], [0.3, 0.3, 0.5, GOLD]].forEach(([a, b, c, col], i) => S.box(x + a, y + b, z + c, 0.55, 0.55, 0.5, col, { nojit: true, top: col === GOLD ? GOLD2 : '#A9A6B0', sort: x + y + 1.2 + i * 0.01 })); }
const SEV = [15.4, 13.8];
const HH = { x: 11.6, y: 12.0 }, DOGH = { x: 8.6, y: 14.2, collar: true };
const party = (o) => { const b = outdoor2(clean({ cave: false, view: VIEW, sky: o.sky || 'night', top: o.top, glow2: o.glow2 }));
  const inner = b.extra;
  b.extra = (S, G, H) => { inner(S, G, H);
    if (o.pile) blocksPile(S, G);
    if (o.men) hanukkiah(S, G, o.men);
    if (o.oven) oven(S, G);
    if (o.latkes) latkes(S, G, o.latkes);
    if (o.sevivon) sevivon(S, G, o.sevivon === 'spin');
    dogX(S, G, o.dog === undefined ? DOGH : o.dog);
    if (o.hero) heroX(S, G, o.hero); };
  if (o.glow) b.glow = o.glow;
  return b; };
const Hh = (o) => Object.assign({}, HH, o);
const EMPTY = { candles: false }, CANDLES = { lit: 0 };
const S19 = {
  1: { base: party({ sky: 'sunset', hero: Hh({ arms: 'down' }) }), reveal: party({ sky: 'sunset', hero: Hh({ arms: 'up' }), dog: Object.assign({ wag: true }, DOGH), top: iconBubble([HH.x, HH.y, 6.6], 'menorah') }) },
  2: { base: party({ sky: 'sunset', hero: Hh({}), pile: true }), reveal: party({ sky: 'sunset', hero: Hh({ arms: 'up' }), men: EMPTY, glow2: MGLOW(3.4, '#FFE9B0') }) },
  3: { base: party({ sky: 'sunset', hero: Hh({}), men: EMPTY }), reveal: party({ sky: 'sunset', hero: Hh({}), men: CANDLES, glow2: MGLOW(3.4, '#FFFFFF') }) },
  4: { base: party({ hero: Hh({}), men: CANDLES }), reveal: party({ hero: Hh({ hold: 'flint' }), men: CANDLES, glow2: [HH.x + 0.6, HH.y + 2.2, 6.4, 1.8, '#FFE9B0'] }) },
  5: { base: party({ hero: Hh({ hold: 'flint' }), men: CANDLES }), reveal: party({ hero: Hh({ hold: 'flint' }), men: { lit: 1 }, glow: MGLOW(2.6) }) },
  6: { base: party({ hero: Hh({}), men: { lit: 1 }, glow: MGLOW(2.6) }), reveal: party({ hero: Hh({}), men: { lit: 4 }, glow: MGLOW(3.6) }) },
  7: { base: party({ hero: Hh({}), men: { lit: 4 }, glow: MGLOW(3.6) }), reveal: party({ hero: Hh({ arms: 'up' }), dog: Object.assign({ wag: true, happy: true }, DOGH), men: { lit: 8 }, glow: MGLOW(5.4) }) },
  8: { base: party({ hero: Hh({}), men: { lit: 8 }, oven: true, glow: MGLOW(5) }), reveal: party({ hero: Hh({ hold3: 'latke' }), men: { lit: 8 }, oven: true, latkes: 4, glow: MGLOW(5), glow2: [12.8, 15.4, 1.2, 2.4, '#FFE9B0'] }) },
  9: { base: party({ hero: Hh({}), men: { lit: 8 }, glow: MGLOW(5) }), reveal: party({ hero: Hh({ arms: 'up' }), men: { lit: 8 }, sevivon: 'spin', glow: MGLOW(5), glow2: [SEV[0] + 0.5, SEV[1] + 0.5, 1.2, 2.2, '#C4DCFF'] }) },
  10: { base: party({ hero: Hh({}), men: { lit: 8 }, sevivon: 'stop', glow: MGLOW(5) }),
        reveal: party({ hero: Hh({ arms: 'up' }), dog: Object.assign({ wag: true, happy: true }, DOGH), men: { lit: 8 }, sevivon: 'stop', glow: MGLOW(5),
          top: rowBubble([SEV[0] + 0.5, SEV[1] + 0.5, 2.2], [{ letter: 'פ' }, { letter: 'ה' }, { letter: 'ג' }, { letter: 'נ' }]) }) },
};

/* ---------- episode 20: the ghast ---------- */
// the ghast: original block mob, a big white floating cube with hanging legs; face on the side that looks at the hero
const GH = { x: 14.2, y: 6.6, z: 4.6 };
function ghast(S, p) { const ox = p.x, oy = p.y, z0 = p.z, u = (p.big ? 0.5 : 0.42); const k = ox + oy + 2.4; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: 'g' + ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 1.02, fr: 0.86 }, o || {}));
  const W1 = '#F4F2F0', W2 = '#DAD6D2', W3 = '#C4BFBA', EYE = '#2A2233', RED = '#D8323C';
  [[1, 1, 5], [4, 1, 7], [7, 1, 4], [1, 4, 6], [4, 4, 8], [7, 4, 5], [1, 7, 4], [4, 7, 6], [7, 7, 7]].forEach(([x, y, h]) => B(x, y, -h, 1.0, 1.0, h, W2, { top: W1 }));
  const open = p.mouth === 'open';
  const face = [[1.6 * u, 5.2 * u, 1.6 * u, open ? 1.2 * u : 0.4 * u, open ? RED : EYE], [5.8 * u, 5.2 * u, 1.6 * u, open ? 1.2 * u : 0.4 * u, open ? RED : EYE],
    [1.9 * u, 2.4 * u, 0.6 * u, 2.6 * u, W3], [6.1 * u, 2.4 * u, 0.6 * u, 2.6 * u, W3],
    open ? [3.0 * u, 0.6 * u, 3.0 * u, 2.6 * u, '#3A1E2A'] : [3.4 * u, 2.0 * u, 2.2 * u, 0.6 * u, EYE]];
  if (open) face.push([3.4 * u, 0.9 * u, 2.2 * u, 0.6 * u, RED]);
  B(0, 0, 0, 9, 9, 9, W1, { top: '#FFFFFF', decR: face, decL: [[1.2 * u, 3.0 * u, 1.0 * u, 1.0 * u, W2], [5.6 * u, 6.2 * u, 1.4 * u, 0.8 * u, W2]] }); }
function fireball(S, x, y, z, back) { S.box(x, y, z, 1.4, 1.4, 1.4, '#E8732C', { nojit: true, top: '#FFD27A', fl: 1.1, fr: 1, sort: x + y + 5, decR: [[0.3, 0.3, 0.5, 0.5, '#FFD27A']], decL: [[0.5, 0.6, 0.4, 0.4, '#F2A541']] });
  [[1.0, -0.5, 0.3], [1.8, -1.0, 0.5], [2.6, -1.4, 0.6]].forEach(([a, b, c], i) => { const d = back ? -1 : 1; S.box(x + a * d + (back ? 0.4 : 0), y + b * d + (back ? 0.4 : 0), z + c, 0.6 - i * 0.14, 0.6 - i * 0.14, 0.6 - i * 0.14, ['#F2A541', '#FFD27A', '#FFF2C4'][i], { nojit: true, op: 0.85, sort: x + y + 5 + (i + 1) * 0.01 }); }); }
function bigBang(S, x, y, z) {
  [[-0.4, -0.4, 0.2, 2.2], [1.4, 0.8, 0.6, 1.6], [-1.2, 1.4, 0.8, 1.5], [0.8, -1.2, 1.2, 1.5], [0.0, 0.4, 2.0, 2.0], [-1.0, -0.6, 2.6, 1.3], [1.6, 0.0, 2.8, 1.1], [0.2, -0.2, 3.8, 1.3]]
    .forEach(([a, b, c, s], i) => S.box(x + a, y + b, z + c - 2, s, s, s, ['#FFF2C4', '#F2A541', '#FFFFFF', '#E8732C', '#FFD27A'][i % 5], { nojit: true, op: 0.94, sort: x + y + 9 + i * 0.01 })); }
function tearOnGround(S, x, y) { S.box(x, y, 1, 0.7, 0.7, 0.8, '#8CCDEB', { nojit: true, top: '#E9F6FB', sort: x + y + 2 }); S.box(x + 0.18, y + 0.18, 1.8, 0.34, 0.34, 0.34, '#B4E0F2', { nojit: true, top: '#FFFFFF', sort: x + y + 2.01 }); }
const HS20 = { x: 9.0, y: 11.6 }, DOGF = { x: 8.8, y: 14.6, collar: true }, ARMED = { hold: 'sword', helmet: true, shield: true };
const nether = (o) => { const f = fireWorld({ dog: o.dog === undefined ? DOGF : o.dog }); const inner = f.extra;
  f.extra = (S, G, H) => { inner(S, G, H); const G1 = () => 1;
    if (o.ghast) ghast(S, Object.assign({}, GH, o.ghast));
    if (o.ball) fireball(S, ...o.ball);
    if (o.bang) bigBang(S, GH.x + 1.6, GH.y + 1.8, GH.z);
    if (o.puff) poof(S, o.puff[0], o.puff[1], o.puff[2]);
    if (o.tear) tearOnGround(S, ...o.tear);
    if (o.piglin) piglin(S, G1, Object.assign({}, PG, o.piglin));
    if (o.goldOut) { const [x, y] = o.goldOut; S.box(x, y, 1, 0.9, 0.5, 0.35, GOLD, { nojit: true, top: GOLD2, sort: x + y + 1.4 }); }
    if (o.hero) heroX(S, G1, o.hero); };
  f.view = FIRE_VIEW; f.top = o.top || null; if (o.glow2) f.glow2 = o.glow2; if (o.glow) f.glow = o.glow; return f; };
const HA = (o) => Object.assign({}, ARMED, HS20, o);
const BALL1 = [11.2, 9.6, 3.4], BALL2 = [10.4, 10.6, 2.6], BALLB = [11.6, 9.0, 4.2];
const S20 = {
  1: { base: nether({ hero: HA({ arms: 'down' }) }), reveal: nether({ hero: HA({}), glow2: [10, 10, 1, 8, '#FF3A2A'] }) },
  2: { base: nether({ hero: HA({}) }), reveal: nether({ hero: HA({}), ghast: {}, glow2: [GH.x + 2, GH.y + 2, GH.z + 2, 4.4, '#FFFFFF'] }) },
  3: { base: nether({ hero: HA({}), ghast: {} }), reveal: nether({ hero: HA({}), ghast: { big: true }, glow2: [GH.x + 2.2, GH.y + 2.2, GH.z + 2, 5.6, '#FFFFFF'] }) },
  4: { base: nether({ hero: HA({}), ghast: { big: true } }), reveal: nether({ hero: HA({}), ghast: { big: true, mouth: 'open' }, glow2: [GH.x + 1.2, GH.y + 4.2, GH.z + 1.4, 2.2, '#FF6A5A'] }) },
  5: { base: nether({ hero: HA({}), ghast: { big: true, mouth: 'open' } }), reveal: nether({ hero: HA({}), ghast: { big: true, mouth: 'open' }, ball: BALL1, glow2: [BALL1[0] + 0.5, BALL1[1] + 0.5, BALL1[2] + 0.5, 2.8, '#FF8A3A'] }) },
  6: { base: nether({ hero: HA({}), ghast: { big: true }, ball: BALL2 }), reveal: nether({ hero: HA({ arms: 'up' }), ghast: { big: true }, ball: BALL2.concat([true]), puff: [BALL2[0] - 0.4, BALL2[1] + 0.4, BALL2[2] - 0.4], glow2: [BALL2[0] + 0.5, BALL2[1] + 0.5, BALL2[2] + 0.5, 3, '#FFD27A'] }) },
  7: { base: nether({ hero: HA({}), ghast: { big: true }, ball: BALL2.concat([true]) }), reveal: nether({ hero: HA({ arms: 'up' }), ghast: { big: true, mouth: 'open' }, ball: BALLB.concat([true]), glow2: [BALLB[0] + 0.5, BALLB[1] + 0.5, BALLB[2] + 0.5, 3, '#FF8A3A'] }) },
  8: { base: nether({ hero: HA({}), ghast: { big: true, mouth: 'open' }, ball: BALLB.concat([true]) }), reveal: nether({ hero: HA({ arms: 'up' }), bang: true, glow2: [GH.x + 1.6, GH.y + 1.8, GH.z, 7, '#FFE9B0'] }) },
  9: { base: nether({ hero: HA({}), tear: [12.6, 9.2] }), reveal: nether({ hero: HA({ hold3: 'tear' }), glow2: [HS20.x + 0.6, HS20.y + 2.2, 6.4, 2.6, '#8CCDEB'] }) },
  10: { base: nether({ hero: HA({}) }), reveal: nether({ hero: HA({ arms: 'up' }), dog: Object.assign({ wag: true, happy: true }, DOGF), top: iconBubble([HS20.x, HS20.y, 4.6], 'heart') }) },
};

/* ---------- episode 21: the piglins ---------- */
// the piglin: original block mob, a pink face with a wide snout and floppy ears, brown clothes, a gold belt and a gold sword
const PG = { x: 14.4, y: 11.6 };
function piglin(S, G, p) { const { x: ox, y: oy } = p; const z0 = G(ox, oy); const u = 0.44; const k = ox + oy + 1.2; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: 'p' + ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.9, fr: 0.78 }, o || {}));
  const SKIN = '#E8A3A0', SKIN2 = '#D48A88', SNOUT = '#F2BDB8', TOP = '#6B4426', TOP2 = '#8A5A2E', PANTS = '#4A3020', EYE = '#2A2233';
  B(0, 0, 0, 2.3, 2, 1, '#3A2A20'); B(0, 2.4, 0, 2.3, 2, 1, '#3A2A20'); B(0, 0, 1, 2, 2, 3, PANTS); B(0, 2.4, 1, 2, 2, 3, PANTS);
  B(0.2, -1.5, 5, 1.6, 1.4, 4, SKIN2); // far arm
  B(0, -0.1, 4, 2.2, 4.6, 5, TOP, { decR: [[0, 0, 0.6 * u, 4.6 * u, GOLD], [1.6 * u, 0.6 * u, 1.4 * u, 1.4 * u, TOP2]] });
  const angry = p.mood === 'angry', happy = p.mood === 'happy';
  const brow = angry ? [[0.6 * u, 2.9 * u, 1.2 * u, 0.4 * u, EYE], [3.0 * u, 2.9 * u, 1.2 * u, 0.4 * u, EYE]] : [];
  B(-0.7, -0.4, 9, 3.8, 5.2, 4, SKIN, { top: SKIN2, decR: [[0.8 * u, 2.1 * u, 0.8 * u, 0.8 * u, EYE], [3.4 * u, 2.1 * u, 0.8 * u, 0.8 * u, EYE], [0.8 * u, 1.9 * u, 0.4 * u, 0.4 * u, '#FFFFFF'], [3.4 * u, 1.9 * u, 0.4 * u, 0.4 * u, '#FFFFFF']].concat(brow),
    decL: [[0, 2.6 * u, 3.8 * u, 0.6 * u, SKIN2]] });
  B(3.1, 1.2, 9.4, 1.0, 2.4, 1.6, SNOUT, { decR: [[0.5 * u, 0.5 * u, 0.4 * u, 0.5 * u, '#9A4A4A'], [1.5 * u, 0.5 * u, 0.4 * u, 0.5 * u, '#9A4A4A']] });
  if (happy) B(3.1, 1.6, 8.8, 0.4, 1.6, 0.4, '#9A4A4A');
  B(3.1, 0.0, 8.7, 0.6, 0.6, 0.9, '#FFF2C4'); B(3.1, 4.2, 8.7, 0.6, 0.6, 0.9, '#FFF2C4'); // little tusks
  B(0.4, -1.0, 10.6, 1.6, 0.8, 2.4, SKIN2); B(0.4, 4.8, 10.6, 1.6, 0.8, 2.4, SKIN2); // ears
  // near arm: holds the gold sword, or up when angry, or out with a gift
  if (p.hold === 'gold') { B(0.3, 4.5, 6.8, 1.6, 1.4, 2.2, SKIN2); B(0.6, 4.9, 9, 1.4, 1.3, 2.4, SKIN2); B(0.4, 4.3, 11.4, 2.8, 1.8, 1.1, GOLD, { top: GOLD2 }); }
  else if (p.hold === 'potion') { B(0.3, 4.5, 6.2, 3.0, 1.4, 1.6, SKIN2); B(2.6, 4.4, 7.8, 1.8, 1.8, 2.0, '#F2843A', { top: '#F6A45A', op: 0.95 }); B(3.0, 4.8, 9.8, 1.0, 1.0, 0.8, '#D9E4EC'); }
  else if (angry) { B(0.3, 4.5, 6.8, 1.6, 1.4, 2.2, SKIN2); B(0.6, 4.9, 9, 1.4, 1.3, 2.4, SKIN2); B(0.9, 5.2, 11.4, 0.8, 0.8, 5.2, GOLD, { top: GOLD2, fl: 1.05, fr: 0.92 }); B(0.5, 4.6, 11.0, 1.6, 2.0, 0.5, '#7A4E2B'); }
  else { B(0.3, 4.5, 5, 1.6, 1.4, 4, SKIN2); B(0.6, 4.9, 3.6, 0.8, 0.8, 1.4, '#7A4E2B'); B(0.6, 4.9, -0.6, 0.8, 0.8, 4.2, GOLD, { top: GOLD2 }); } }
const HS21 = { x: 9.2, y: 11.4 };
const HB = (o) => Object.assign({ hold: 'sword', shield: true }, HS21, o);
const HG = (o) => Object.assign({ shield: true, ghelmet: true }, HS21, o);
const ANGRY = (x, y) => [x + 0.6, y + 0.8, 3.4, 3, '#FF3A2A'];
const S21 = {
  1: { base: nether({ hero: HB({ helmet: true }) }), reveal: nether({ hero: HB({ helmet: true }), piglin: {}, glow2: [PG.x + 0.6, PG.y + 0.8, 3, 3.2, '#FFB3BA'] }) },
  2: { base: nether({ hero: HB({ helmet: true }), piglin: {} }), reveal: nether({ hero: HB({ helmet: true }), piglin: { mood: 'angry' }, glow2: ANGRY(PG.x, PG.y) }) },
  3: { base: nether({ hero: HB({ helmet: true }), piglin: { mood: 'angry' } }), reveal: nether({ hero: HB({ helmet: true }), piglin: { mood: 'angry' }, top: iconBubble([HS21.x, HS21.y, 6.6], 'gold') }) },
  4: { base: nether({ hero: HB({ helmet: true }), piglin: { mood: 'angry' } }), reveal: nether({ hero: HG({}), piglin: { mood: 'angry' }, glow2: [HS21.x + 0.6, HS21.y + 1.2, 6.4, 1.8, GOLD2] }) },
  5: { base: nether({ hero: HG({}), piglin: { mood: 'angry' } }), reveal: nether({ hero: HG({}), piglin: {}, glow2: [PG.x + 0.6, PG.y + 0.8, 3, 3.2, '#FFE9B0'] }) },
  6: { base: nether({ hero: HG({}), piglin: {} }), reveal: nether({ hero: HG({}), piglin: { mood: 'happy' }, top: iconBubble([PG.x, PG.y, 6.6], 'gold') }) },
  7: { base: nether({ hero: HG({}), piglin: {} }), reveal: nether({ hero: HG({ hold3: 'gold' }), piglin: { mood: 'happy' }, glow2: [HS21.x + 1.6, HS21.y + 0.4, 6.2, 1.8, GOLD2] }) },
  8: { base: nether({ hero: HG({}), piglin: { mood: 'happy', hold: 'gold' } }), reveal: nether({ hero: HG({ hold3: 'potion' }), piglin: { mood: 'happy', hold: 'gold' }, glow2: [HS21.x + 0.6, HS21.y + 2.2, 6.4, 2.0, '#F6A45A'] }) },
  9: { base: nether({ hero: HG({}), piglin: { mood: 'happy', hold: 'gold' } }), reveal: nether({ hero: HG({ arms: 'up' }), piglin: { mood: 'happy', hold: 'gold' }, dog: Object.assign({ wag: true }, DOGF), top: iconBubble([PG.x, PG.y, 6.6], 'heart') }) },
  10: { base: nether({ hero: HG({}), dog: DOGF }), reveal: outdoor2({ sky: 'morning', houses: A.V, furnace: 'lit', villagers: [A.VILL[0]], hero: Object.assign({ arms: 'up', helmet: true }, A.HERO_V), dog: { x: 15.2, y: 13.6, collar: true, wag: true, happy: true } }) },
};

const SAGA5 = { s19: { pages: S19, hm: hmSaga }, s20: { pages: S20, hm: hmSaga }, s21: { pages: S21, hm: hmSaga } };
module.exports = { SAGA5 };
if (require.main === module) { renderAll(SAGA5, process.argv.slice(2), __dirname); console.log('done'); }
