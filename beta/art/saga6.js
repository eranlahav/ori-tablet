// Saga episodes 22-24 (2026-12-13): Guy and the netherite, the chicken jockey, the axolotl aquarium.
// Same voxel engine, same saga island and fire world, same hero and dog (Charlie). Original block art only.
// Usage: node art/saga6.js [s22|s23|s24] [page]  -> writes art/s22/p{n}-{base|reveal}-{wide|tall}.svg
const T = require('./stories.js');
const { renderAll } = T;
const A = require('./saga.js');
const { hero, outdoor2, fireWorld, mobber, mobber2, iconBubble, poof, hmSaga, CAVE_VIEW } = A;

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const VIEW = { wide: { s: 54, cx: 848, cy: 40 }, tall: { s: 46, cx: 540, cy: 300 } };
const FIRE_VIEW = { wide: { s: 56, cx: 800, cy: 60 }, tall: { s: 44, cx: 500, cy: 300 } };
const NETH = '#6E6A78', NETH2 = '#B0ACBC', NETH3 = '#36323C';

/* ---------- the hero, plus what he holds only in these episodes ---------- */
function heroX(S, G, p) { const q = Object.assign({}, p); const extra = p.hold3; if (extra) { q.arms = 'up'; delete q.hold; } if (p.shieldUp) delete q.shield;
  hero(S, G, q);
  const ox = p.x, oy = p.y, z0 = (p.z != null ? p.z : G(ox, oy)), u = p.scale || 0.44, k = ox + oy + 1.2 + 0.06; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.9, fr: 0.78 }, o || {}));
  if (p.shieldUp) B(2.6, -0.6, 5.6, 0.7, 4.6, 6.0, '#8A5A2E', { top: '#B07A42', decR: [[2.0 * u, 0, 0.7 * u, 6.0 * u, '#3D6FB0'], [0, 2.7 * u, 4.6 * u, 0.7 * u, '#3D6FB0'], [0, 5.5 * u, 4.6 * u, 0.5 * u, '#B9C3CF']] });
  if (extra === 'netherite') B(0.0, 4.6, 14.2, 3.2, 1.8, 1.3, NETH, { top: NETH2, decR: [[0.3 * u, 0.4 * u, 0.8 * u, 0.4 * u, '#E3DEF0']], decL: [[0.4 * u, 0.4 * u, 1.2 * u, 0.4 * u, '#9A96A8']] });
  if (extra === 'bucket' || extra === 'bucketAx') { B(0.4, 4.0, 12.2, 2.4, 2.4, 2.4, '#B9C3CF', { top: '#5AAFCD', decR: [[0, 1.8 * u, 2.4 * u, 0.3 * u, '#8792A0']] });
    B(1.4, 4.0, 14.6, 0.3, 0.3, 1.0, '#8792A0'); B(1.4, 6.1, 14.6, 0.3, 0.3, 1.0, '#8792A0'); B(1.4, 4.0, 15.5, 0.3, 2.4, 0.3, '#8792A0');
    if (extra === 'bucketAx') { B(1.0, 4.5, 14.4, 1.4, 1.4, 0.9, '#F4A6C6', { top: '#FAC4DA', decR: [[0.2 * u, 0.4 * u, 0.3 * u, 0.3 * u, '#241C2E'], [0.9 * u, 0.4 * u, 0.3 * u, 0.3 * u, '#241C2E']] });
      B(1.2, 4.0, 14.9, 0.4, 0.5, 0.8, '#E0558C'); B(1.2, 5.9, 14.9, 0.4, 0.5, 0.8, '#E0558C'); } }
  if (extra === 'fish') { B(0.6, 4.0, 13.0, 1.4, 3.2, 1.2, '#F2843A', { top: '#F6A45A', decR: [[0.4 * u, 0.5 * u, 0.4 * u, 0.4 * u, '#241C2E']] }); B(0.8, 7.2, 12.8, 1.0, 1.0, 1.6, '#D8642A'); }
}
const dogX = (S, G, d) => { if (d) mobber2(S, G, Object.assign({ kind: 'dog' }, d)); };

/* ---------- Guy, Ori's friend: an original look (green shirt, red cap, brown hair) ---------- */
function guy(S, G, p) { const { x: ox, y: oy } = p; const z0 = (p.z != null ? p.z : G(ox, oy)); const u = 0.44; const k = ox + oy + 1.2; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: 'guy' + ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.9, fr: 0.78 }, o || {}));
  const SKIN = '#E2AC82', TOP = '#4FA35A', TOP2 = '#3E8A48', PANTS = '#55505E', SHOE = '#3A3040', HAIR = '#6B3E22', CAP = '#D8323C', CAP2 = '#B02A32', EYE = '#2A2233';
  const arms = p.arms || 'down';
  if (arms === 'up') { B(0.2, -1.5, 9, 1.4, 1.3, 3.4, TOP); B(0.2, -1.5, 12.4, 1.4, 1.3, 1.2, SKIN); }
  else { B(0.2, -1.5, 5, 1.6, 1.4, 4, TOP); B(0.2, -1.5, 4, 1.6, 1.4, 1, SKIN); }
  B(0, 0, 0, 2.3, 2, 1, SHOE); B(0, 2.4, 0, 2.3, 2, 1, SHOE); B(0, 0, 1, 2, 2, 3, PANTS); B(0, 2.4, 1, 2, 2, 3, PANTS);
  B(0, -0.1, 4, 2.2, 4.6, 5, TOP, { decR: [[0, 2.0 * u, 4.6 * u, 0.8 * u, TOP2], [0, 3.4 * u, 4.6 * u, 0.8 * u, TOP2]], decL: [[0, 2.0 * u, 2.2 * u, 0.8 * u, TOP2]] });
  const smile = p.happy ? [[1.4 * u, 0.6 * u, 1.8 * u, 0.4 * u, '#B5563C'], [1.1 * u, 0.95 * u, 0.4 * u, 0.3 * u, '#B5563C'], [3.1 * u, 0.95 * u, 0.4 * u, 0.3 * u, '#B5563C']] : [[1.7 * u, 0.6 * u, 1.2 * u, 0.35 * u, '#B5563C']];
  B(-0.7, -0.1, 9, 3.6, 4.6, 4, SKIN, { decR: [[0, 3.2 * u, 4.6 * u, 0.8 * u, HAIR], [0.8 * u, 1.7 * u, 0.8 * u, 1.0 * u, EYE], [3.0 * u, 1.7 * u, 0.8 * u, 1.0 * u, EYE], [0.85 * u, 2.3 * u, 0.3 * u, 0.3 * u, '#FFFFFF'], [3.05 * u, 2.3 * u, 0.3 * u, 0.3 * u, '#FFFFFF']].concat(smile),
    decL: [[0, 1.8 * u, 3.6 * u, 2.2 * u, HAIR]] });
  B(-0.9, -0.3, 12.8, 4.0, 5.0, 1.4, CAP, { top: '#E8505A', decL: [[0, 0.2 * u, 4.0 * u, 0.3 * u, CAP2]] }); B(3.1, 0.2, 12.8, 1.6, 4.0, 0.4, CAP2, { top: CAP }); // cap with its bill to the front
  if (arms === 'up' || p.hold || p.hold3) { B(0.3, 4.5, 6.8, 1.6, 1.4, 2.2, TOP); B(0.6, 4.9, 9, 1.4, 1.3, 3.4, TOP); B(0.6, 4.9, 12.4, 1.4, 1.3, 1.2, SKIN); }
  else { B(0.3, 4.5, 5, 1.6, 1.4, 4, TOP); B(0.3, 4.5, 4, 1.6, 1.4, 1, SKIN); }
  if (p.hold === 'pick') { B(0.9, 5.0, 12.4, 0.8, 0.8, 4.4, '#7A4E2B'); B(0.5, 3.0, 16.4, 1.6, 4.8, 1.1, '#9FB3C8', { top: '#C8D6E4' }); }
  if (p.hold3 === 'netherite') B(0.0, 4.6, 14.2, 3.2, 1.8, 1.3, NETH, { top: NETH2, decR: [[0.3 * u, 0.4 * u, 0.8 * u, 0.4 * u, '#E3DEF0']], decL: [[0.4 * u, 0.4 * u, 1.2 * u, 0.4 * u, '#9A96A8']] }); }

/* ---------- episode 22: Guy and the netherite ---------- */
const HI = { x: 11.2, y: 10.4 }, GI = { x: 11.8, y: 14.8 }, DOGI = { x: 8.4, y: 13.0, collar: true };
const island = (o) => { const b = outdoor2(clean({ cave: false, view: VIEW, sky: o.sky || 'morning', top: o.top, glow2: o.glow2 }));
  const inner = b.extra;
  b.extra = (S, G, H) => { inner(S, G, H);
    dogX(S, G, o.dog === undefined ? DOGI : o.dog);
    if (o.guy) guy(S, G, Object.assign({}, GI, o.guy));
    if (o.hero) heroX(S, G, o.hero); };
  if (o.glow) b.glow = o.glow;
  return b; };
// ancient debris: the block the netherite hides in, brown with rings
const DB = { x: 12.2, y: 12.4 };
function debris(S, o) { const { x, y } = DB; const ring = [[0.15, 0.15, 0.7, 0.1, '#4A2E24'], [0.15, 0.75, 0.7, 0.1, '#4A2E24'], [0.15, 0.15, 0.1, 0.7, '#4A2E24'], [0.75, 0.15, 0.1, 0.7, '#4A2E24'], [0.35, 0.35, 0.3, 0.3, '#9A7A64']];
  const crack = o === 'crack' ? [[0.1, 0.5, 0.5, 0.06, '#120E14'], [0.5, 0.2, 0.06, 0.4, '#120E14'], [0.5, 0.6, 0.4, 0.06, '#120E14']] : [];
  const sc = (d) => d.map(([a, b, w, h, c]) => [a * 1.3, b * 1.3, w * 1.3, h * 1.3, c]);
  S.box(x, y, 1, 1.3, 1.3, 1.3, '#6B4A3A', { nojit: true, top: '#7A5A48', decR: sc(ring.concat(crack)), decL: sc(ring.concat(crack)), decT: sc(ring), sort: x + y + 1.6 }); }
function pit(S, x, y) { S.box(x, y, 0.02, 1.6, 1.6, 0.99, '#1A1620', { nojit: true, top: '#0E0B12', sort: x + y + 1.2 }); }
const HN = { x: 9.4, y: 9.4 }, GN = { x: 8.6, y: 13.8 }, DOGF = { x: 6.4, y: 8.4, collar: true };
const nether = (o) => { const f = fireWorld({ dog: o.dog === undefined ? DOGF : o.dog }); const inner = f.extra;
  f.extra = (S, G, H) => { inner(S, G, H); const G1 = () => 1;
    if (o.pit) pit(S, ...o.pit);
    if (o.debris) debris(S, o.debris);
    if (o.puff) poof(S, o.puff[0], o.puff[1], o.puff[2]);
    if (o.guy) guy(S, G1, Object.assign({}, GN, o.guy));
    if (o.hero) heroX(S, G1, Object.assign({}, HN, o.hero)); };
  f.view = FIRE_VIEW; f.top = o.top || null; if (o.glow2) f.glow2 = o.glow2; if (o.glow) f.glow = o.glow; return f; };
const DIG = { hold: 'dpick' }, DBGLOW = (r, c) => [DB.x + 0.5, DB.y + 0.5, 1.6, r, c || '#C9A6FF'];
const S22 = {
  1: { base: island({ hero: Object.assign({ arms: 'down' }, HI) }), reveal: island({ hero: Object.assign({ arms: 'up' }, HI), guy: { arms: 'up', happy: true }, glow2: [GI.x + 0.6, GI.y + 1, 3, 3.2, '#FFE9B0'] }) },
  2: { base: island({ hero: HI, guy: {} }), reveal: island({ hero: HI, guy: { happy: true }, dog: Object.assign({ wag: true }, DOGI), top: iconBubble([GI.x, GI.y, 6.6], 'heart') }) },
  3: { base: island({ hero: HI, guy: {} }), reveal: island({ hero: HI, guy: { arms: 'up' }, top: iconBubble([GI.x, GI.y, 6.6], 'netherite') }) },
  4: { base: island({ hero: Object.assign({ hold: 'dpick' }, HI), guy: { hold: 'pick' } }), reveal: nether({ hero: { arms: 'up' }, guy: { arms: 'up' }, glow2: [10, 10, 1, 8, '#FF3A2A'] }) },
  5: { base: nether({ hero: DIG, guy: {} }), reveal: nether({ hero: DIG, guy: {}, pit: [11.0, 11.0], puff: [11.2, 11.4, 1.4] }) },
  6: { base: nether({ hero: DIG, guy: {}, pit: [11.0, 11.0] }), reveal: nether({ hero: DIG, guy: { happy: true }, pit: [11.0, 11.0], debris: true, glow2: DBGLOW(2.4) }) },
  7: { base: nether({ hero: DIG, guy: {}, pit: [11.0, 11.0], debris: true }), reveal: nether({ hero: DIG, guy: {}, pit: [11.0, 11.0], debris: 'crack', puff: [DB.x + 0.8, DB.y + 0.2, 1.8] }) },
  8: { base: nether({ hero: DIG, guy: { hold: 'pick' }, pit: [11.0, 11.0], debris: 'crack' }), reveal: nether({ hero: DIG, guy: { hold: 'pick' }, pit: [11.0, 11.0], puff: [DB.x + 0.2, DB.y + 0.2, 1.2], glow2: DBGLOW(3, '#FFE9B0') }) },
  9: { base: nether({ hero: {}, guy: {}, pit: [11.0, 11.0] }), reveal: nether({ hero: { hold3: 'netherite' }, guy: { hold3: 'netherite', happy: true }, pit: [11.0, 11.0], top: iconBubble([HN.x, HN.y, 4.4], 'netherite') }) },
  10: { base: island({ hero: HI, guy: {} }), reveal: island({ hero: Object.assign({ arms: 'up' }, HI), guy: { arms: 'up', happy: true }, dog: Object.assign({ wag: true, happy: true }, DOGI), top: iconBubble([HI.x, HI.y, 6.6], 'heart') }) },
};

/* ---------- episode 23: the chicken jockey ---------- */
// a chicken, an original block mob; a baby zombie can ride on its back
function chicken(S, G, p) { const { x: ox, y: oy } = p; const z0 = (p.z != null ? p.z : G(ox, oy)); const u = p.scale || 0.6; const k = ox + oy + 1.2; let n = 0;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: 'c' + ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.9, fr: 0.78 }, o || {}));
  const W = '#F4F2EE', W2 = '#DAD6D0', OR = '#F2A541', RED = '#D8323C', EYE = '#1E1822';
  B(1.2, 0.9, 0, 0.6, 0.6, 2.2, OR); B(1.2, 2.7, 0, 0.6, 0.6, 2.2, OR); B(1.0, 0.7, 0, 1.4, 1.0, 0.3, OR); B(1.0, 2.5, 0, 1.4, 1.0, 0.3, OR);
  B(-0.6, 0, 2.2, 4.6, 4.2, 3.4, W, { top: '#FFFFFF', decL: [[0.6 * u, 0.8 * u, 2.6 * u, 1.6 * u, W2]] });
  B(-1.4, 0.8, 4.4, 1.0, 2.6, 2.2, W2, { top: W });
  B(3.0, 0.9, 5.0, 2.0, 2.4, 3.4, W, { top: '#FFFFFF', decR: [[0.3 * u, 2.2 * u, 0.5 * u, 0.6 * u, EYE], [1.6 * u, 2.2 * u, 0.5 * u, 0.6 * u, EYE]] });
  B(5.0, 1.4, 6.6, 1.0, 1.4, 0.8, OR); B(5.0, 1.8, 5.4, 0.6, 0.6, 1.2, RED); B(3.6, 1.6, 8.4, 1.0, 1.0, 0.6, RED);
  if (p.rider) mobber(S, G, { kind: 'zombie', x: ox + 0.2 * u, y: oy + 0.6 * u, z: z0 + 5.4 * u, scale: 0.3 }); }
function egg(S, x, y, z) { S.box(x, y, z, 0.7, 0.6, 0.85, '#EBDDB8', { nojit: true, top: '#F7ECD2', sort: x + y + 2 }); }
function streaks(S, x, y, z) { [[0, 0, 0.4, 2.0], [0.3, 0.9, 1.0, 1.6], [0.1, 1.8, 0.6, 1.8]].forEach(([a, b, c, l], i) => S.box(x + a, y + b, z + c, l, 0.12, 0.12, '#FFFFFF', { nojit: true, op: 0.75, sort: x + y + 4 + i * 0.01 })); }
const HJ = { x: 10.8, y: 12.4 }, DOGJ = { x: 7.8, y: 14.4, collar: true }, CK = { x: 16.2, y: 10.4 }, CK2 = { x: 14.2, y: 11.2 };
const ARMED = { hold: 'sword', shield: true, helmet: true };
const night = (o) => { const b = outdoor2(clean({ cave: false, view: VIEW, sky: o.sky || 'night', top: o.top, glow2: o.glow2 }));
  const inner = b.extra;
  b.extra = (S, G, H) => { inner(S, G, H);
    if (o.chick) chicken(S, G, Object.assign({}, CK, o.chick));
    if (o.egg) egg(S, CK.x - 0.6, CK.y + 2.4, G(CK.x, CK.y));
    if (o.streaks) streaks(S, o.streaks[0], o.streaks[1], G(o.streaks[0], o.streaks[1]) + 0.6);
    if (o.puff) poof(S, o.puff[0], o.puff[1], G(o.puff[0], o.puff[1]) + o.puff[2]);
    dogX(S, G, o.dog === undefined ? DOGJ : o.dog);
    if (o.hero) heroX(S, G, Object.assign({}, ARMED, HJ, o.hero)); };
  if (o.glow) b.glow = o.glow;
  return b; };
const JOCK = { rider: true }, JOCK2 = Object.assign({ rider: true }, CK2);
const S23 = {
  1: { base: night({ sky: 'sunset', hero: {} }), reveal: night({ hero: {}, glow: [HJ.x + 0.5, HJ.y + 0.5, 3, 3.6, '#FFE9B0'] }) },
  2: { base: night({ hero: {} }), reveal: night({ hero: {}, chick: JOCK, glow2: [CK.x + 0.8, CK.y + 1, 3, 3.4, '#C9E0B0'] }) },
  3: { base: night({ hero: {}, chick: JOCK }), reveal: night({ hero: {}, chick: JOCK, glow2: [CK.x + 0.6, CK.y + 1, 4.2, 1.8, '#9FE07A'] }) },
  4: { base: night({ hero: {}, chick: JOCK }), reveal: night({ hero: {}, chick: JOCK, glow2: [CK.x + 0.8, CK.y + 1, 2.2, 2.4, '#FFFFFF'] }) },
  5: { base: night({ hero: {}, chick: JOCK }), reveal: night({ hero: {}, chick: JOCK2, streaks: [CK2.x + 2.4, CK2.y + 0.2] }) },
  6: { base: night({ hero: {}, chick: JOCK2 }), reveal: night({ hero: { shieldUp: true }, chick: JOCK2, glow2: [HJ.x + 1.6, HJ.y + 1.2, 3.6, 2.4, '#C4DCFF'] }) },
  7: { base: night({ hero: { shieldUp: true }, chick: JOCK2 }), reveal: night({ hero: { arms: 'up' }, chick: JOCK2, puff: [CK2.x + 0.4, CK2.y + 0.6, 2.8], glow2: [CK2.x + 0.6, CK2.y + 1, 3.4, 2.4, '#FFE9B0'] }) },
  8: { base: night({ hero: {}, chick: JOCK2 }), reveal: night({ hero: { arms: 'up' }, chick: CK2, puff: [CK2.x + 0.6, CK2.y + 0.4, 2.4], dog: Object.assign({ wag: true, happy: true }, DOGJ) }) },
  9: { base: night({ hero: {}, chick: {} }), reveal: night({ hero: {}, chick: {}, egg: true, glow2: [CK.x - 0.2, CK.y + 2.7, 1.6, 1.6, '#FFF2C4'] }) },
  10: { base: night({ hero: {}, chick: {}, egg: true }), reveal: night({ sky: 'morning', hero: { arms: 'up' }, chick: {}, egg: true, dog: Object.assign({ wag: true, happy: true }, DOGJ), top: iconBubble([CK.x, CK.y, 4.6], 'heart') }) },
};

/* ---------- episode 24: the axolotl aquarium ---------- */
// the axolotl: an original block mob, a pink (or blue) body with frilly gills; it faces the front
const PINK = ['#F4A6C6', '#FAC4DA', '#E0558C'], BLUE = ['#6E8FE0', '#9DB4F0', '#3F5FB8'];
function axolotl(S, p) { const { x: ox, y: oy, z: z0 } = p; const u = p.scale || 0.3; const k = ox + oy + (p.sortAdd || 1.4); let n = 0; const [C, C2, GL] = p.blue ? BLUE : PINK;
  const B = (x, y, z, w, d, h, col, o) => S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp: 'a' + ox + ',' + oy, sort: k + (n++) * 0.001, nojit: true, fl: 0.95, fr: 0.82 }, o || {}));
  [[0.4, -0.4], [0.4, 1.8], [2.8, -0.4], [2.8, 1.8]].forEach(([x, y]) => B(x, y, 0, 0.6, 0.6, 0.6, GL));
  B(-2.0, 0.5, 0.7, 2.0, 0.8, 0.9, C2, { top: C2 });
  B(0, 0, 0.5, 4.0, 2.0, 1.3, C, { top: C2 });
  B(4.0, -0.2, 0.5, 2.0, 2.4, 1.5, C, { top: C2, decR: [[0.2 * u, 0.8 * u, 0.45 * u, 0.45 * u, '#241C2E'], [1.75 * u, 0.8 * u, 0.45 * u, 0.45 * u, '#241C2E'], [0.8 * u, 0.3 * u, 0.8 * u, 0.16 * u, '#9A3A5A']] });
  [[4.2, 1.6], [4.9, 2.0], [5.5, 1.5]].forEach(([x, h]) => { B(x, -0.9, 1.0, 0.5, 0.7, h, GL); B(x, 2.2, 1.0, 0.5, 0.7, h, GL); }); }
const LUSH_LIGHT = { top: 1, left: 0.8, right: 0.62, tintTop: [180, 255, 170, 0.12], tintSide: [40, 90, 60, 0.18] };
const MOSS = ['#5E8C3A', '#6A9A42', '#57843A', '#729F48'], STONE = ['#5E5B66', '#66636E', '#58555F', '#6A6773', '#53505B'];
const POOL = { x0: 12, x1: 16, y0: 5, y1: 9 }, AQ = { x: 11.6, y: 12.8, w: 4.4, d: 3.0, h: 2.2 };
const inPool = (x, y) => x >= POOL.x0 && x <= POOL.x1 && y >= POOL.y0 && y <= POOL.y1;
const hsh = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const pk = (arr, h) => arr[Math.floor(h * arr.length) % arr.length];
function lushRoom(o) { return (S) => {
  for (let x = 3; x <= 17; x++) for (let y = 3; y <= 17; y++) { S.vox(x, y, -1, '#3A3642');
    if (inPool(x, y)) S.vox(x, y, 0, ['#3E8FB0', '#4698B8'][(x + y) % 2], { top: ['#4FA3C2', '#5AAFCD'][(x + y) % 2], nojit: true });
    else S.vox(x, y, 0, '#6B4A32', { top: pk(MOSS, hsh(x, y, 1)), nojit: true }); }
  for (let y = 3; y <= 17; y++) for (let z = 1; z <= 6; z++) S.vox(3, y, z, pk(STONE, hsh(3, y, z)), hsh(y, z, 2) > 0.55 ? { decR: [[0, 0.6, 1, 0.4, '#5E8C3A']] } : {});
  for (let x = 4; x <= 17; x++) for (let z = 1; z <= 6; z++) S.vox(x, 3, z, pk(STONE, hsh(x, 3, z + 9)), hsh(x, z, 3) > 0.55 ? { decL: [[0, 0.6, 1, 0.4, '#5E8C3A']] } : {});
  // glow berries hanging on the walls, pink flowers and moss on the floor
  [[5, 4.2], [8, 4.2], [11, 4.2], [15, 4.2]].forEach(([x, z], i) => { S.box(x + 0.4, 3.95, z, 0.08, 0.08, 2.4, '#4F8F3A', { nojit: true, sort: x + 4.5 });
    S.box(x + 0.3, 3.9, z + 0.2, 0.3, 0.3, 0.3, '#FFD27A', { nojit: true, top: '#FFF2C4', fl: 1.1, fr: 1, sort: x + 4.6 }); });
  [[6, 6], [9, 5], [6, 15], [15, 16], [4, 9]].forEach(([x, y], i) => { S.box(x + 0.3, y + 0.3, 1, 0.12, 0.12, 0.5, '#4F8F3A', { nojit: true, sort: x + y + 1.1 });
    S.box(x + 0.15, y + 0.15, 1.5, 0.42, 0.42, 0.3, '#F07AAE', { nojit: true, top: '#F8A8CC', sort: x + y + 1.2 }); });
  if (o.pool) o.pool.forEach((a) => axolotl(S, Object.assign({ z: 0.85 }, a)));
  if (o.aq) aquarium(S, o.aq);
  if (o.dog) mobber2(S, () => 1, Object.assign({ kind: 'dog' }, o.dog));
  if (o.hero) heroX(S, () => 1, Object.assign({}, HL, o.hero));
}; }
function aquarium(S, a) { const { x, y, w, d, h } = AQ; const s0 = x + y;
  S.box(x, y, 1, w, d, 0.3, '#E8D8A8', { nojit: true, top: '#F2E4B8', sort: s0 + 0.2 });
  S.box(x + 0.1, y + 0.1, 1.3, w - 0.2, d - 0.2, h - 0.5, '#4FA3C2', { nojit: true, op: 0.55, top: '#8CCDEB', sort: s0 + 0.3 });
  (a.axos || []).forEach((q, i) => axolotl(S, Object.assign({ z: 1.4, scale: 0.24, sortAdd: 0.5 + i * 0.05 }, q)));
  (a.fish || []).forEach(([fx, fy, fz], i) => { S.box(fx, fy, fz, 0.5, 0.22, 0.26, '#F2843A', { nojit: true, top: '#F6A45A', sort: s0 + 0.8 + i * 0.01 }); S.box(fx - 0.2, fy + 0.02, fz, 0.2, 0.18, 0.3, '#D8642A', { nojit: true, sort: s0 + 0.81 + i * 0.01 }); });
  const G1 = '#DDEFF5', G2 = '#BFDCE8'; const post = (px, py) => S.box(px, py, 1.3, 0.16, 0.16, h - 0.3, G1, { nojit: true, top: '#FFFFFF', sort: px + py + 3 });
  post(x, y); post(x + w - 0.16, y); post(x, y + d - 0.16); post(x + w - 0.16, y + d - 0.16);
  S.box(x, y, 1 + h - 0.15, w, 0.16, 0.15, G2, { nojit: true, top: G1, sort: s0 + 3 }); S.box(x, y + d - 0.16, 1 + h - 0.15, w, 0.16, 0.15, G2, { nojit: true, top: G1, sort: s0 + d + 3 });
  S.box(x, y, 1 + h - 0.15, 0.16, d, 0.15, G2, { nojit: true, top: G1, sort: s0 + 3 }); S.box(x + w - 0.16, y, 1 + h - 0.15, 0.16, d, 0.15, G2, { nojit: true, top: G1, sort: s0 + w + 3 });
  S.box(x + w - 0.02, y + 0.1, 1.3, 0.02, d - 0.2, h - 0.5, '#CDEBF4', { nojit: true, op: 0.25, sort: s0 + w + 2.9 }); S.box(x + 0.1, y + d - 0.02, 1.3, w - 0.2, 0.02, h - 0.5, '#CDEBF4', { nojit: true, op: 0.25, sort: s0 + d + 2.9 }); }
const HL = { x: 7.8, y: 10.2 }, DOGL = { x: 9.2, y: 6.2, collar: true };
const LUSH_VIEW = { wide: { s: 56, cx: 800, cy: 60 }, tall: { s: 44, cx: 500, cy: 300 } };
const lush = (o) => ({ noIsland: true, noClouds: true, sky: 'night', view: LUSH_VIEW, light: LUSH_LIGHT,
  bg: (v) => `<rect width="${v.W}" height="${v.H}" fill="#101A16"/><rect y="${v.H * 0.35}" width="${v.W}" height="${v.H * 0.4}" fill="#16241E"/><rect y="${v.H * 0.75}" width="${v.W}" height="${v.H * 0.25}" fill="#1C2E26"/>`,
  glow: [10, 8, 4.4, 9, '#BFF0A0'], glow2: o.glow2 || null, top: o.top || null, extra: lushRoom(Object.assign({ dog: DOGL }, o)) });
const AX1 = { x: 13.2, y: 6.4 }, AQ3 = [{ x: 12.4, y: 13.4 }, { x: 13.9, y: 14.6 }, { x: 14.0, y: 13.2 }], AQB = { x: 12.2, y: 14.6, blue: true };
const FISH = [[12.8, 13.9, 2.5], [14.6, 14.3, 2.7], [13.4, 15.1, 2.3]];
const S24 = {
  1: { base: outdoor2({ sky: 'day', hero: Object.assign({ arms: 'down' }, A.HERO_M) }), reveal: lush({ hero: { arms: 'up' } }) },
  2: { base: lush({ hero: {} }), reveal: lush({ hero: {}, pool: [AX1], glow2: [AX1.x + 0.6, AX1.y + 0.3, 1.2, 2.2, '#FAC4DA'] }) },
  3: { base: lush({ hero: {}, pool: [AX1] }), reveal: lush({ hero: {}, pool: [AX1], glow2: [AX1.x + 0.6, AX1.y + 0.3, 1.2, 2.8, '#F4A6C6'], top: iconBubble([AX1.x, AX1.y, 2.6], 'heart') }) },
  4: { base: lush({ hero: {}, pool: [AX1] }), reveal: lush({ hero: { hold3: 'bucket' }, pool: [AX1], glow2: [HL.x + 0.6, HL.y + 2.2, 6.2, 1.8, '#8CCDEB'] }) },
  5: { base: lush({ hero: { hold3: 'bucket' }, pool: [AX1] }), reveal: lush({ hero: { hold3: 'bucketAx' }, glow2: [HL.x + 0.6, HL.y + 2.2, 6.6, 1.8, '#FAC4DA'] }) },
  6: { base: lush({ hero: { hold3: 'bucketAx' } }), reveal: lush({ hero: { arms: 'up' }, aq: { axos: [AQ3[0]] }, glow2: [AQ.x + 2.2, AQ.y + 1.5, 2, 3.4, '#BFE6F0'] }) },
  7: { base: lush({ hero: {}, aq: { axos: [AQ3[0]] } }), reveal: lush({ hero: { arms: 'up' }, aq: { axos: AQ3 }, glow2: [AQ.x + 2.2, AQ.y + 1.5, 2, 3.4, '#FAC4DA'] }) },
  8: { base: lush({ hero: {}, aq: { axos: AQ3 } }), reveal: lush({ hero: {}, aq: { axos: AQ3.concat([AQB]) }, glow2: [AQB.x + 0.4, AQB.y + 0.3, 1.8, 1.8, '#9DB4F0'] }) },
  9: { base: lush({ hero: {}, aq: { axos: AQ3.concat([AQB]) } }), reveal: lush({ hero: { hold3: 'fish' }, aq: { axos: AQ3.concat([AQB]), fish: FISH }, glow2: [AQ.x + 2.2, AQ.y + 1.5, 2.4, 2.4, '#F6A45A'] }) },
  10: { base: lush({ hero: {}, aq: { axos: AQ3.concat([AQB]), fish: FISH } }), reveal: lush({ hero: { arms: 'up' }, dog: Object.assign({ wag: true, happy: true }, DOGL), aq: { axos: AQ3.concat([AQB]), fish: FISH }, top: iconBubble([HL.x + 2, HL.y - 2, 3.6], 'heart') }) },
};

const SAGA6 = { s22: { pages: S22, hm: hmSaga }, s23: { pages: S23, hm: hmSaga }, s24: { pages: S24, hm: hmSaga } };
module.exports = { SAGA6, guy, heroX };
if (require.main === module) { renderAll(SAGA6, process.argv.slice(2), __dirname); console.log('done'); }
