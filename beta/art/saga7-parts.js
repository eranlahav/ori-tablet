// Drawing kit for saga episodes 25-27 (the journey with Guy): places, creatures and things, in the current block style.
// The stories themselves (who stands where on each page) are in saga7.js, so a new graphic style only has to replace this file.
// Original block art only. Ori, Guy and Charlie come from saga.js / saga6.js, so they look the same as in earlier episodes.
const T = require('./stories.js');
const { hash } = require('./voxel.js');
const { P, sky, chest, pick, GRASS, SAND, WATER, DIRT, islandH, N } = T;
const A = require('./saga.js');
const { mobber, mobber2, poof } = A;
const { creeper } = require('./saga4.js');
const { guy, heroX } = require('./saga6.js');

const VIEW = { wide: { s: 56, cx: 800, cy: 122 }, tall: { s: 43, cx: 500, cy: 392 } };
const HALL_VIEW = { wide: { s: 54, cx: 800, cy: 146 }, tall: { s: 43, cx: 500, cy: 384 } };
const JUNGLE_VIEW = { wide: { s: 50, cx: 810, cy: 130 }, tall: { s: 42, cx: 505, cy: 428 } };
const G1 = () => 1;
// a set of boxes that belong to one creature or thing, drawn in units of u
const maker = (S, ox, oy, z0, u, grp, k, def) => { let n = 0; return (x, y, z, w, d, h, col, o) =>
  S.box(ox + x * u, oy + y * u, z0 + z * u, w * u, d * u, h * u, col, Object.assign({ grp, sort: k + (n++) * 0.001, nojit: true, fl: 0.92, fr: 0.8 }, def || {}, o || {})); };

/* ---------- what the two friends hold (same hand for both) ---------- */
const HANDS = {
  heart(B, u) { B(-0.2, 3.9, 13.8, 3.0, 3.0, 3.0, '#1F8FC9', { top: '#6FD6F2', fl: 1.05, fr: 0.92, decR: [[0.5 * u, 0.6 * u, 2.0 * u, 1.8 * u, '#0F5F9C'], [1.0 * u, 1.1 * u, 1.0 * u, 0.8 * u, '#BFF4FF']], decL: [[0.5 * u, 0.6 * u, 2.0 * u, 1.8 * u, '#0F5F9C'], [1.0 * u, 1.1 * u, 1.0 * u, 0.8 * u, '#BFF4FF']] }); },
  mace(B, u) { B(0.9, 5.0, 12.4, 0.8, 0.8, 5.0, '#7FA8E8', { top: '#C4DCFF' }); B(-0.2, 3.9, 17.2, 3.0, 3.0, 2.6, '#4A4E5C', { top: '#7D8394', decR: [[0.3 * u, 0.3 * u, 0.6 * u, 0.6 * u, '#9AA2B4'], [2.1 * u, 0.3 * u, 0.6 * u, 0.6 * u, '#9AA2B4'], [1.2 * u, 1.1 * u, 0.6 * u, 0.6 * u, '#C4DCFF']], decL: [[0.3 * u, 0.3 * u, 0.6 * u, 0.6 * u, '#9AA2B4'], [2.1 * u, 0.3 * u, 0.6 * u, 0.6 * u, '#9AA2B4']] });
    [[1.0, 3.2, 18.2, 0.6, 0.7, 0.6], [1.0, 6.9, 18.2, 0.6, 0.7, 0.6], [2.8, 5.1, 18.2, 0.7, 0.6, 0.6], [1.0, 5.1, 19.8, 0.6, 0.6, 0.7]].forEach((q) => B(...q, '#9AA2B4', { top: '#C6CCD8' })); },
  seeds(B) { [[0.7, 4.7, 13.7], [1.5, 5.3, 13.7], [0.9, 5.5, 14.1], [1.4, 4.7, 14.2]].forEach((q) => B(...q, 0.7, 0.7, 0.5, '#7FB83E', { top: '#CFE58A' })); },
  fish(B, u) { B(0.6, 4.0, 13.4, 1.4, 3.4, 1.4, '#C99A6B', { top: '#E3BE92', decR: [[2.5 * u, 0.7 * u, 0.4 * u, 0.4 * u, '#241C2E']] }); B(0.8, 7.4, 13.1, 1.0, 1.0, 2.0, '#A87A4E'); },
  key(B) { B(0.9, 5.1, 13.4, 0.7, 0.7, 3.4, '#E08A5A', { top: '#F6B58A' }); B(0.7, 4.4, 16.6, 1.1, 2.1, 1.8, '#5AAE98', { top: '#9FE0CC' }); B(0.9, 5.8, 13.8, 0.7, 0.9, 0.7, '#E08A5A'); },
  bow(B) { B(1.6, 5.4, 6.6, 1.9, 1.3, 1.3, '#E2AC82'); [[7.0, 6.0, 2.5], [6.4, 8.5, 1.7], [5.6, 10.2, 1.3], [6.4, 4.3, 1.7], [5.6, 3.0, 1.3]].forEach(([y, z, h]) => B(3.5, y, z, 0.7, 0.8, h, '#8A5A2E', { top: '#B07A42' })); B(3.7, 5.4, 3.2, 0.2, 0.2, 8.2, '#F4EAD6'); },
  disc(B, u) { B(0.6, 3.8, 13.6, 0.8, 3.4, 3.4, '#2A2436', { top: '#4A4260', decR: [[1.1 * u, 1.1 * u, 1.2 * u, 1.2 * u, '#5BE0A0'], [1.5 * u, 1.5 * u, 0.4 * u, 0.4 * u, '#1A1620'], [0.4 * u, 2.6 * u, 0.8 * u, 0.3 * u, '#6A6284']] }); },
};
const handOf = (S, G, p, grp) => { if (!p.item) return; const z0 = p.z != null ? p.z : G(p.x, p.y), u = p.scale || 0.44; HANDS[p.item](maker(S, p.x, p.y, z0, u, grp, p.x + p.y + 1.4), u); };
function ori(S, G, p) { const q = Object.assign({}, p); if (p.item) q.arms = 'up'; if (p.air) airUnder(S, p); if (p.hop) hopShadow(S, G, p); heroX(S, G, q); handOf(S, G, q, p.x + ',' + p.y); if (p.parrot) parrot(S, G, { x: p.x - 0.05, y: p.y + 2.05, z: (p.z != null ? p.z : G(p.x, p.y)) + 13.7 * 0.44 - 1.7, scale: 0.36, grp: p.x + ',' + p.y, k: p.x + p.y + 1.5 }); }
function guyX(S, G, p) { const q = Object.assign({}, p); if (p.item && p.item !== 'bow') q.arms = 'up'; if (p.air) airUnder(S, p); if (p.hop) hopShadow(S, G, p); guy(S, G, q); handOf(S, G, q, 'guy' + p.x + ',' + p.y); }
const dog = (S, G, p) => mobber2(S, G, Object.assign({ kind: 'dog', collar: true }, p));
// thrown up by the wind: a shadow on the floor and swirls under the feet
function airUnder(S, p) { const { x, y, z } = p, h = z - 1; S.box(x - 0.2, y - 0.2, 1, 1.6, 2.2, 0.02, '#1E2A30', { nojit: true, op: 0.4 });
  [0, 1, 2, 3].forEach((i) => { const w = 0.8 + i * 0.42; ringBox(S, x + 0.5 - w / 2 + (i % 2 ? 0.12 : -0.12), y + 0.95 - w / 2, 1.1 + (h - 0.35) * i / 4, w, i % 2 ? '#D3E2F8' : '#F2F7FF', 0.85, 0.24); });
  [[-1.0, 0.2, 0.3], [1.5, 1.6, 0.5], [-0.6, 2.2, 0.8]].forEach(([a, b, c]) => S.box(x + a, y + b, 1 + c * h, 0.34, 0.34, 0.34, '#FFFFFF', { nojit: true, op: 0.85 })); }
const hopShadow = (S, G, p) => { const g = G(p.x, p.y); S.box(p.x - 0.2, p.y - 0.2, g, 1.6, 2.2, 0.02, '#12201A', { nojit: true, op: 0.5 }); };
function ringBox(S, x, y, z, w, col, op, h) { const t = 0.16, hh = h || 0.14, o = { nojit: true, op, fl: 1.02, fr: 0.94 };
  S.box(x, y, z, w, t, hh, col, o); S.box(x, y + w - t, z, w, t, hh, col, o); S.box(x, y + t, z, t, w - 2 * t, hh, col, o); S.box(x + w - t, y + t, z, t, w - 2 * t, hh, col, o); }

/* ---------- episode 25: the sea ---------- */
// a friend swimming flat in the water toward the viewer's right, one arm stretched out
function swimmer(S, p) { const g = p.who === 'guy', u = 0.44, B = maker(S, p.x, p.y, p.z, u, 'sw' + p.x + ',' + p.y, p.x + p.y + 1.2);
  const SKIN = g ? '#E2AC82' : '#EDBE94', TOP = g ? '#4FA35A' : '#E8732C', TOP2 = g ? '#3E8A48' : '#F6A45A', PANTS = g ? '#55505E' : '#3D5A8C', SHOE = g ? '#3A3040' : '#F4EAD6', HAIR = g ? '#6B3E22' : '#33263A', EYE = '#2A2233';
  B(-5.4, 0.0, 0.9, 1, 2, 2, SHOE); B(-5.4, 2.4, 0.1, 1, 2, 2, SHOE); B(-4.4, 0.0, 0.9, 3.2, 2, 2, PANTS); B(-4.4, 2.4, 0.1, 3.2, 2, 2, PANTS);
  if (!g) B(-1.0, 0.3, 2.6, 4.2, 3.8, 1.5, '#2FA39A');
  B(-1.2, -0.1, 0.3, 5.2, 4.6, 2.3, TOP, { decL: [[0.4 * u, 0, 4.4 * u, 0.6 * u, TOP2]] });
  B(3.6, -1.5, 0.8, 4.2, 1.4, 1.4, TOP); B(7.8, -1.5, 0.8, 1.2, 1.4, 1.4, SKIN);
  B(4.0, -0.1, 0.4, 3.6, 4.6, 4, SKIN, { decR: [[0, 3.1 * u, 4.6 * u, 0.9 * u, HAIR], [0.8 * u, 1.7 * u, 0.8 * u, 1.0 * u, EYE], [3.0 * u, 1.7 * u, 0.8 * u, 1.0 * u, EYE], [0.85 * u, 2.3 * u, 0.3 * u, 0.3 * u, '#FFFFFF'], [3.05 * u, 2.3 * u, 0.3 * u, 0.3 * u, '#FFFFFF'], [1.5 * u, 0.55 * u, 1.6 * u, 0.4 * u, '#B5563C'], [1.2 * u, 0.9 * u, 0.4 * u, 0.3 * u, '#B5563C'], [3.0 * u, 0.9 * u, 0.4 * u, 0.3 * u, '#B5563C']], decL: [[0, 1.8 * u, 3.6 * u, 2.2 * u, HAIR]] });
  if (g) { B(3.8, -0.3, 4.2, 4.0, 5.0, 1.4, '#D8323C', { top: '#E8505A' }); B(7.8, 0.2, 4.2, 1.6, 4.0, 0.4, '#B02A32', { top: '#D8323C' }); }
  else { B(3.6, -0.3, 4.3, 4.1, 5.0, 0.8, HAIR); B(4.2, 0.6, 5.1, 1.4, 1.4, 0.6, HAIR); B(5.6, 2.4, 5.1, 1.4, 1.4, 0.6, HAIR); }
  B(1.2, 4.5, 0.0, 1.5, 2.6, 1.3, TOP); B(1.2, 7.1, 0.0, 1.5, 1.0, 1.3, SKIN); }
// the dolphin: an original block animal; arc > 0 bends it into a leap
function dolphin(S, p) { const u = p.scale || 0.5, B0 = maker(S, p.x, p.y, p.z, u, 'dol' + p.x + ',' + p.y, p.x + p.y + 1.6, { fl: 0.96, fr: 0.86 });
  const cut = p.water ? (p.water - p.z) / u : -1e9; // p.water = height of the surface: only what is above it is drawn
  const trim = (d, c) => (d || []).map(([a, b, w, h, col]) => [a, Math.max(0, b - c * u), w, Math.min(h, b + h - c * u), col]).filter((q) => q[3] > 0);
  const B = (x, y, z, w, d, h, col, o) => { const c = cut - z; if (c >= h) return; if (c <= 0) return B0(x, y, z, w, d, h, col, o); B0(x, y, cut, w, d, h - c, col, Object.assign({}, o, { decL: trim(o && o.decL, c), decR: trim(o && o.decR, c) })); }; const C = '#6F9CC6', C2 = '#9CC4E6', BL = '#E9F1F6', D = '#5B7A9A', EYE = '#1E1822';
  const a = p.arc || 0, up = (i) => a * (1 - Math.pow((i - 3) / 3, 2)) * 1.0;
  B(-1.6, -1.0, up(0) + 0.8, 1.4, 4.6, 0.5, D, { top: C }); // fluke
  B(-0.2, 0.7, up(1) * 0.75 + 0.5, 1.7, 1.2, 1.2, C, { top: C2, decL: [[0, 0, 1.7 * u, 0.35 * u, BL]] });
  B(1.5, 0.3, up(2) * 0.95 + 0.25, 1.9, 2.0, 1.9, C, { top: C2, decL: [[0, 0, 1.9 * u, 0.6 * u, BL]] });
  B(3.4, 0.0, up(3), 2.6, 2.6, 2.5, C, { top: C2, decL: [[0, 0, 2.6 * u, 0.8 * u, BL]] });
  B(4.0, 1.05, up(3) + 2.5, 1.5, 0.5, 0.8, D); B(4.2, 1.05, up(3) + 3.3, 0.7, 0.5, 0.6, D);
  B(4.0, 2.6, up(3) + 0.1, 1.3, 1.6, 0.4, D, { top: C }); B(4.0, -1.6, up(3) + 0.1, 1.3, 1.6, 0.4, D, { top: C });
  const hz = up(4) * 0.8;
  B(6.0, 0.1, hz + 0.1, 2.3, 2.4, 2.4, C, { top: C2, decL: [[0, 0, 2.3 * u, 0.8 * u, BL], [1.2 * u, 1.1 * u, 0.55 * u, 0.6 * u, EYE], [1.3 * u, 1.45 * u, 0.2 * u, 0.2 * u, '#FFFFFF'], [1.0 * u, 0.55 * u, 1.3 * u, 0.2 * u, D]], decR: [[0, 0, 2.4 * u, 0.8 * u, BL], [0.05 * u, 1.2 * u, 0.4 * u, 0.6 * u, EYE], [1.95 * u, 1.2 * u, 0.4 * u, 0.6 * u, EYE]] });
  B(8.3, 0.6, hz + 0.2, 1.5, 1.4, 1.0, C, { top: C2, decL: [[0, 0, 1.5 * u, 0.4 * u, BL]], decR: [[0, 0, 1.4 * u, 0.4 * u, BL]] }); }
function boatBig(S, x, y, z) { const W = '#A9743C', D = '#7A5228', L = 6.4, Y = 3.0; S.box(x, y, z, L, Y, 0.4, D); S.box(x, y, z + 0.4, L, 0.3, 0.8, W, { top: '#C08A50' }); S.box(x, y + Y - 0.3, z + 0.4, L, 0.3, 0.8, W, { top: '#C08A50', decL: [[0, 0.32, L, 0.1, D]] });
  S.box(x, y + 0.3, z + 0.4, 0.3, Y - 0.6, 0.8, W, { top: '#C08A50' }); S.box(x + L - 0.3, y + 0.3, z + 0.4, 0.3, Y - 0.6, 0.8, W, { top: '#C08A50' }); }
function splash(S, x, y, z, k) { [[0, 0, 0.0, 0.5], [0.7, 0.5, 0.3, 0.4], [-0.5, 0.6, 0.4, 0.35], [0.2, -0.6, 0.7, 0.35], [0.9, -0.3, 0.9, 0.28], [-0.4, -0.2, 1.1, 0.25]].forEach(([a, b, c, s], i) => S.box(x + a * (k || 1), y + b * (k || 1), z + c, s, s, s, '#EAF7FC', { nojit: true, op: 0.9, sort: x + y + 5 + i * 0.01 })); }
function waterTile(S, x, y) { const h = hash(x, y, 1); S.vox(x, y, 0, pick(WATER, h), { decT: hash(x, y, 2) > 0.8 ? [[0.15, 0.4, 0.7, 0.14, '#BFE6F0', 0.8]] : [] }); }
const people = (S, G, o) => { if (o.ori) ori(S, G, o.ori); if (o.guy) guyX(S, G, o.guy); if (o.dog) dog(S, G, o.dog); };
const common = (o, d) => ({ noIsland: true, noClouds: true, sky: o.sky || 'day', view: d.view || VIEW, light: d.light, bg: d.bg, glow: o.glow || d.glow || null, glow2: o.glow2 || null, top: o.top || null, extra: d.extra });
function openSea(o) { return common(o, { extra: (S) => { for (let x = 3; x <= 17; x++) for (let y = 3; y <= 17; y++) { S.vox(x, y, -1, '#2F7C9D'); waterTile(S, x, y); }
  if (o.boat) { const [bx, by] = o.boat; boatBig(S, bx, by, 1.0); if (o.ori) ori(S, G1, Object.assign({ x: bx + 3.7, y: by + 0.6, z: 1.4 }, o.ori)); if (o.guy) guyX(S, G1, Object.assign({ x: bx + 1.1, y: by + 0.6, z: 1.4 }, o.guy)); }
  if (o.dolphin) dolphin(S, o.dolphin); (o.splash || []).forEach((q) => splash(S, ...q)); } }); }
const REEF_BG = (v) => `<rect width="${v.W}" height="${v.H}" fill="#12456E"/><rect y="${v.H * 0.3}" width="${v.W}" height="${v.H * 0.4}" fill="#175A86"/><rect y="${v.H * 0.7}" width="${v.W}" height="${v.H * 0.3}" fill="#1C6A98"/>`
  + [0.12, 0.34, 0.6, 0.82].map((t, i) => `<polygon points="${v.W * t},0 ${v.W * (t + 0.07)},0 ${v.W * (t - 0.02)},${v.H} ${v.W * (t - 0.16)},${v.H}" fill="#8FE0F5" opacity="${i % 2 ? 0.08 : 0.12}"/>`).join('');
const CORAL = [['#F0609A', '#FA9CC4'], ['#F2C94C', '#FFE58A'], ['#F2843A', '#F9B27A'], ['#9A5BD8', '#C59CF0'], ['#E04A54', '#F28A90']];
function coral(S, x, y, k) { const [c, t] = CORAL[k % 5]; const b = (a, d, z, w, e, h) => S.box(x + a, y + d, z, w, e, h, c, { nojit: true, top: t, fl: 0.95, fr: 0.8 });
  if (k % 2) { b(0, 0, 1, 1, 1, 0.9); b(0.2, 0.2, 1.9, 0.6, 0.6, 0.5); } else { b(0.35, 0.35, 1, 0.3, 0.3, 1.9); b(0.0, 0.35, 1.9, 0.35, 0.3, 0.8); b(0.65, 0.35, 1.5, 0.35, 0.3, 0.9); b(0.35, 0.0, 2.2, 0.3, 0.35, 0.7); } }
const REEF = [[4, 5, 0], [6, 4, 1], [8, 3, 2], [4, 8, 3], [3, 11, 1], [11, 3, 4], [14, 3, 0], [16, 4, 3], [17, 7, 2], [5, 3, 4], [3, 14, 0], [6, 16, 2], [16, 15, 1], [4, 17, 4], [13, 17, 0], [17, 12, 4]];
function reef(o) { return common(o, { bg: REEF_BG, light: { top: 1, left: 0.88, right: 0.72, tintTop: [90, 180, 230, 0.13], tintSide: [30, 80, 140, 0.13] },
  extra: (S) => { for (let x = 3; x <= 17; x++) for (let y = 3; y <= 17; y++) S.vox(x, y, 0, pick(['#E0CA90', '#EBD59C', '#D6BF84'], hash(x, y, 3)));
    REEF.forEach(([x, y, k]) => coral(S, x, y, k));
    [[5, 6, 4], [9, 4, 5], [4, 13, 4], [15, 6, 3], [15, 17, 2]].forEach(([x, y, h]) => { for (let i = 0; i < h; i++) S.box(x + 0.3 + (i % 2) * 0.12, y + 0.3, 1 + i, 0.32, 0.32, 1, i % 2 ? '#3E9F4A' : '#4FB45C', { nojit: true }); });
    [[6.5, 13, 5.5], [13, 6, 6], [11.6, 15.5, 5.6], [16, 10.5, 5], [9, 8, 8]].forEach(([x, y, z], i) => S.box(x, y, z, 0.26, 0.26, 0.26, '#D6F4FC', { nojit: true, op: 0.75, sort: 60 + i }));
    (o.fish || []).forEach(([x, y, z, c]) => { S.box(x, y, z, 0.8, 0.3, 0.5, c, { nojit: true, top: '#FFE9B0', decL: [[0.55, 0.25, 0.1, 0.1, '#241C2E']] }); S.box(x - 0.3, y + 0.05, z + 0.02, 0.28, 0.2, 0.46, c, { nojit: true }); });
    (o.swim || []).forEach((q) => { swimmer(S, q); if (q.fast) streaks(S, q.x - 5.0, q.y + 0.6, q.z + 0.4); });
    if (o.dolphin) { dolphin(S, o.dolphin); if (o.dolphin.fast) streaks(S, o.dolphin.x - 3.6, o.dolphin.y + 0.2, o.dolphin.z + 0.4); } } }); }
function streaks(S, x, y, z) { [[0, 0, 0.0, 2.0], [0.5, 0.8, 0.8, 1.6], [-0.2, 1.5, 0.3, 1.8]].forEach(([a, b, c, l], i) => S.box(x + a, y + b, z + c, l, 0.12, 0.12, '#FFFFFF', { nojit: true, op: 0.8, sort: x + y + 1 + i * 0.01 })); }
// a small beach: sand at the back and left, clear water on the right and in front
const isSea = (x, y) => x + y * 0.25 > 14.3 + hash(x, y, 5) * 0.8;
function beach(o) { return common(o, { extra: (S) => {
  for (let x = 3; x <= 17; x++) for (let y = 3; y <= 17; y++) { S.vox(x, y, -1, '#C9AE74'); if (isSea(x, y)) S.box(x, y, 0, 1, 1, 0.7, pick(WATER, hash(x, y, 1)), { decT: hash(x, y, 2) > 0.72 ? [[0.15, 0.4, 0.7, 0.14, '#BFE6F0', 0.8]] : [] });
    else S.vox(x, y, 0, x + y < 9 ? DIRT : pick(SAND, hash(x, y, 4)), x + y < 9 ? { top: pick(GRASS, hash(x, y, 4)) } : {}); }
  [[4, 4, 3], [5, 3, 4], [3, 5, 2], [7, 3, 2]].forEach(([x, y, h]) => { for (let i = 0; i < h; i++) S.box(x + 0.35, y + 0.35, 1 + i, 0.34, 0.34, 1, i % 2 ? '#8FCF6A' : '#7DBE58', { nojit: true }); });
  if (o.pit) { S.box(8.8, 8.8, 1, 3.0, 2.8, 0.02, '#8A6A3E', { nojit: true, top: '#7A5A32' }); [[8.0, 11.8], [11.9, 8.2], [7.9, 9.0], [11.4, 11.7]].forEach(([x, y]) => S.box(x, y, 1, 0.9, 0.8, 0.5, '#DEC587', { nojit: true, top: '#EAD49C' })); }
  if (o.chest) chest(S, G1, { x: 9.3, y: 9.5, open: o.chest === 'open' });
  if (o.heart) heartBlock(S, 9.8, 9.7, 3.0);
  if (o.puff) o.puff.forEach((q) => poof(S, ...q));
  if (o.dolphin) dolphin(S, o.dolphin); (o.splash || []).forEach((q) => splash(S, ...q)); people(S, G1, o); } }); }
function heartBlock(S, x, y, z) { S.box(x, y, z, 1.1, 1.1, 1.1, '#1F8FC9', { nojit: true, top: '#6FD6F2', fl: 1.05, fr: 0.92, decR: [[0.18, 0.2, 0.74, 0.7, '#0F5F9C'], [0.36, 0.38, 0.38, 0.34, '#BFF4FF']], decL: [[0.18, 0.2, 0.74, 0.7, '#0F5F9C'], [0.36, 0.38, 0.38, 0.34, '#BFF4FF']] }); }

/* ---------- episode 26: the copper hall and the breeze ---------- */
const TUFF = ['#6C7069', '#747971', '#646861', '#7B8078'], COP = ['#C8744E', '#D28058', '#BC6A46'], OXI = ['#5AAE98', '#66BCA4', '#4E9E8A'];
const HALL_BG = (v) => `<rect width="${v.W}" height="${v.H}" fill="#1B1A22"/><rect y="${v.H * 0.35}" width="${v.W}" height="${v.H * 0.4}" fill="#232430"/><rect y="${v.H * 0.75}" width="${v.W}" height="${v.H * 0.25}" fill="#2B2E3A"/>`;
const HALL_LIGHT = { top: 1, left: 0.82, right: 0.66, tintTop: [255, 214, 170, 0.12], tintSide: [70, 60, 90, 0.12] };
function wallBlock(copper, a, z) { if (!copper) return [pick(TUFF, hash(a, z, 7)), null]; const m = a % 5;
  if (m === 0) return [pick(OXI, hash(a, z, 5)), 'pillar']; if (z === 1 || z === 6) return [pick(COP, hash(a, z, 6)), 'cut']; if (z === 4 && m % 2) return ['#FFCF7A', 'bulb']; return [pick(TUFF, hash(a, z, 7)), null]; }
const WALLDEC = { pillar: [[0.15, 0, 0.12, 1, '#3E8A78'], [0.7, 0, 0.12, 1, '#3E8A78']], cut: [[0, 0.47, 1, 0.06, '#8E4A30'], [0.47, 0, 0.06, 1, '#8E4A30']], bulb: [[0, 0, 1, 0.14, '#8E4A30'], [0, 0.86, 1, 0.14, '#8E4A30'], [0, 0, 0.14, 1, '#8E4A30'], [0.86, 0, 0.14, 1, '#8E4A30'], [0.32, 0.32, 0.36, 0.36, '#FFF2C4']] };
function hall(o) { const cop = !o.plain; return common(o, { view: HALL_VIEW, bg: HALL_BG, light: HALL_LIGHT, 
  extra: (S) => {
    for (let x = 3; x <= 17; x++) for (let y = 3; y <= 17; y++) { S.vox(x, y, -1, '#3A3A40'); const r = Math.max(Math.abs(x - 10), Math.abs(y - 10));
      const c = cop && r === 5 ? pick(COP, hash(x, y, 3)) : cop && r === 2 ? pick(OXI, hash(x, y, 3)) : pick(TUFF, hash(x, y, 2)); S.vox(x, y, 0, c, { nojit: false }); }
    for (let a = 3; a <= 17; a++) for (let z = 1; z <= 6; z++) { const [c, d] = wallBlock(cop, a, z), [c2, d2] = wallBlock(cop, a + 2, z); S.vox(3, a, z, c, d ? { decR: WALLDEC[d] } : {}); if (a > 3) S.vox(a, 3, z, c2, d2 ? { decL: WALLDEC[d2] } : {}); }
    if (o.door) door(S, o.door === 'open');
    if (o.vault) vault(S, o.vault);
    if (o.core) coreBlock(S, o.core[0], o.core[1], o.core[2]);
    if (o.rodAt) rodUp(S, ...o.rodAt);
    if (o.breeze) breeze(S, o.breeze);
    if (o.gust) gust(S, ...o.gust);
    if (o.arrow) arrow(S, ...o.arrow);
    (o.puff || []).forEach((q) => poof(S, ...q));
    people(S, G1, o); } }); }
function door(S, open) { const y = 6, W = 4.4, H = 5.6; S.box(4, y - 0.4, 1, 0.3, 0.4, H + 0.4, '#4E9E8A', { nojit: true, top: '#8AD8C2' }); S.box(4, y + W, 1, 0.3, 0.4, H + 0.4, '#4E9E8A', { nojit: true, top: '#8AD8C2' }); S.box(4, y, 1 + H, 0.3, W, 0.4, '#4E9E8A', { nojit: true, top: '#8AD8C2' });
  if (open) S.box(4, y, 1, 0.06, W, H, '#FFE1A8', { nojit: true, fr: 1 });
  const leaf = (yy) => S.box(4, yy, 1, 0.2, W / 2 - 0.08, H, '#D28058', { nojit: true, top: '#E8A07A', fr: 0.86, decR: [[0.3, 0.4, 1.5, 1.9, '#A85A3A'], [0.45, 0.55, 1.2, 1.6, '#E8A07A'], [0.3, 3.0, 0.65, 1.9, '#3A2A30'], [1.15, 3.0, 0.65, 1.9, '#3A2A30'], [yy === y ? 0.05 : 1.85, 2.5, 0.2, 0.35, '#FFE58A']] });
  if (!open) { leaf(y); leaf(y + W / 2 + 0.04); } }
function vault(S, state) { const x = 13.2, y = 12.6, w = 2.2, c = '#4A5560', c2 = '#66737F'; const lit = state === 'open' ? '#FFD27A' : '#F2A541';
  const bars = [[0.3, 0.3, 1.6, 1.5, lit], [0.62, 0.3, 0.14, 1.5, c], [1.02, 0.3, 0.14, 1.5, c], [1.42, 0.3, 0.14, 1.5, c], [0.3, 0.95, 1.6, 0.14, c], [0.85, 0.7, 0.5, 0.6, '#C8744E'], [1.02, 0.85, 0.16, 0.3, '#1E1822']];
  S.box(x, y, 1, w, w, 2.1, c, { nojit: true, top: c2, decR: state === 'open' ? bars.slice(0, 5) : bars, decL: bars.slice(0, 5), decT: [[0.3, 0.3, 1.6, 1.6, state === 'open' ? lit : '#38424C'], [0, 0, 0.3, 0.3, '#C8744E'], [1.9, 0, 0.3, 0.3, '#C8744E'], [0, 1.9, 0.3, 0.3, '#C8744E'], [1.9, 1.9, 0.3, 0.3, '#C8744E']] }); }
function coreBlock(S, x, y, z) { const d = [[0.08, 0.08, 0.26, 0.26, '#9AA2B4'], [0.86, 0.08, 0.26, 0.26, '#9AA2B4'], [0.08, 0.86, 0.26, 0.26, '#9AA2B4'], [0.86, 0.86, 0.26, 0.26, '#9AA2B4'], [0.45, 0.45, 0.3, 0.3, '#C4DCFF']];
  S.box(x, y, z, 1.2, 1.2, 1.2, '#4A4E5C', { nojit: true, top: '#6C7284', decR: d, decL: d, decT: d, fl: 1, fr: 0.9 }); }
function rodUp(S, x, y, z) { S.box(x + 0.05, y + 0.05, z + 0.3, 0.35, 0.35, 2.0, '#7FA8E8', { nojit: true, top: '#C4DCFF', fl: 1.05, fr: 0.95 }); [z, z + 1.1, z + 2.3].forEach((k) => S.box(x, y, k, 0.45, 0.45, 0.35, '#4F6FC0', { nojit: true, top: '#9DB4F0', fl: 1.05, fr: 0.95 })); }
// the breeze: an original block creature, a calm-coloured head riding on a small whirlwind
function breeze(S, p) { const u = 0.52, B = maker(S, p.x, p.y, (p.z || 1) + 0, u, 'breeze', p.x + p.y + 2, { fl: 0.98, fr: 0.88 }); const C = '#8E9BE0', C2 = '#B9C4F6', D = '#5A62B0', EYE = '#2A2050';
  [[1.5, 0.1], [1.1, 1.1], [0.6, 2.1], [0.1, 3.1], [-0.6, 4.1]].forEach(([a, z], i) => { const w = 4.6 - 2 * a, t = 0.5, o = { op: 0.88, top: '#FFFFFF' }, col = i % 2 ? '#D6E4FA' : '#EAF2FF', s = i % 2 ? 0.25 : -0.25, h = 0.85;
    B(a + s, a, z, w, t, h, col, o); B(a + s, a + w - t, z, w, t, h, col, o); B(a + s, a + t, z, t, w - 2 * t, h, col, o); B(a + s + w - t, a + t, z, t, w - 2 * t, h, col, o); });
  
  const open = p.mouth === 'open';
  B(0, 0, 5.3, 4.6, 4.6, 4.1, C, { top: C2, decL: [[0, 0, 4.6 * u, 0.7 * u, D], [0, 3.2 * u, 4.6 * u, 0.5 * u, C2]], decR: [[0, 3.4 * u, 4.6 * u, 0.4 * u, C2], [0.6 * u, 1.9 * u, 1.1 * u, 1.1 * u, EYE], [2.9 * u, 1.9 * u, 1.1 * u, 1.1 * u, EYE], [0.75 * u, 2.4 * u, 0.45 * u, 0.45 * u, '#FFFFFF'], [3.05 * u, 2.4 * u, 0.45 * u, 0.45 * u, '#FFFFFF'], open ? [1.5 * u, 0.4 * u, 1.6 * u, 1.1 * u, '#EAF2FF'] : [1.6 * u, 0.8 * u, 1.4 * u, 0.35 * u, EYE]] });
  B(1.0, 1.0, 9.4, 2.6, 2.6, 0.7, C2, { top: '#E3E9FF' }); B(1.7, 1.7, 10.1, 1.2, 1.2, 0.7, '#EAF2FF', { op: 0.85 }); }
// a ball of wind with swirls, flying toward the friends (-x)
function gust(S, x, y, z) { const d = [[0.2, 1.2, 1.2, 0.16, '#7A88D8'], [1.24, 0.35, 0.16, 0.9, '#7A88D8'], [0.45, 0.35, 0.8, 0.16, '#7A88D8'], [0.45, 0.35, 0.16, 0.5, '#7A88D8'], [0.45, 0.75, 0.45, 0.16, '#7A88D8']];
  S.box(x, y, z, 1.6, 1.6, 1.6, '#DCE8FC', { nojit: true, top: '#FFFFFF', fl: 1.02, fr: 0.95, decR: d, decL: d });
  [[1.9, 0.2, 0.2, 0.7], [2.0, 1.0, 0.9, 0.55], [2.9, 0.4, 0.8, 0.45], [2.8, 0.9, 0.1, 0.4]].forEach(([a, b, c, w]) => S.box(x + a, y + b, z + c, w, w, w, '#EAF2FF', { nojit: true, op: 0.85 })); }
// an arrow along x; dir -1 = pointing to -x (back at the friends), 1 = pointing to +x
function arrow(S, x, y, z, dir) { const L = 3.0, k = 1.35; S.box(x, y, z, L, 0.26, 0.26, '#8A5A2E', { nojit: true, top: '#C08A50' }); const tip = dir < 0 ? x - 0.4 * k : x + L, tail = dir < 0 ? x + L - 0.6 : x;
  S.box(tip, y - 0.17, z - 0.17, 0.4 * k, 0.6, 0.6, '#C9D2DC', { nojit: true, top: '#FFFFFF' }); S.box(tail, y - 0.24, z - 0.24, 0.6, 0.74, 0.74, '#F4EAD6', { nojit: true, sort: 60, top: '#FFFFFF' });
  [[0.4, 0.3, 1.4], [0.7, -0.1, 1.0]].forEach(([a, c, l]) => S.box(dir < 0 ? x + L + a : x - a - l, y + 0.05, z + c, l, 0.12, 0.12, '#FFFFFF', { nojit: true, op: 0.8 })); }

/* ---------- episode 27: the jungle ---------- */
function hmJungle() { const H = []; for (let x = 0; x < N; x++) { H[x] = []; for (let y = 0; y < N; y++) { let h = islandH(x, y, 4.1); if (h >= 1 && x + y < 13) h = 3; if (h >= 2 && x + y < 9) h = 4; H[x][y] = h; } } return H; }
const JTREES = [[5, 7, 7, 2.9, true], [9, 3, 7, 2.8, true], [4, 12, 6, 2.4, true], [14, 3, 6, 2.4, true]];
const JBAMB = [[7, 5, 5], [6, 5, 6], [7, 4, 4], [2, 9, 5], [12, 3, 5], [12, 2, 4], [17, 5, 4], [17, 6, 3]];
const JFLOW = [[12, 16, '#F07AAE'], [13, 8, '#F2C94C'], [10, 7, '#9A5BD8'], [16, 14, '#F4E9D0'], [6, 14, '#F07AAE']];
// the parrot: an original block bird; dance = tilted with a wing up
function parrot(S, G, p) { const u = p.scale || 0.42, z0 = (p.z != null ? p.z : G(p.x, p.y)), B = maker(S, p.x, p.y, z0, u, p.grp || 'par' + p.x + ',' + p.y, p.k || p.x + p.y + 1.3, { fl: 0.96, fr: 0.84 }); const R = '#E03A3A', R2 = '#F26A5E', Y = '#F2C94C', BL = '#2F7FD8', BK = '#2A2233'; const d = p.dance ? 0.7 : 0;
  B(0.8, 0.5, 0, 0.6, 0.5, 0.9, '#8A8490'); B(0.8, 1.5, 0, 0.6, 0.5, 0.9, '#8A8490');
  B(-1.7, 0.7, 0.8, 1.8, 1.1, 0.8, BL, { top: '#5BA3F0' }); // tail
  B(0, 0, 0.9, 2.0, 2.5, 2.9, R, { top: R2, decR: [[0.5 * u, 0.3 * u, 1.5 * u, 1.6 * u, R2]] });
  if (p.dance) { B(0.2, 2.5, 2.4, 1.3, 1.9, 0.7, BL, { top: Y }); B(0.2, -1.9, 3.0, 1.3, 1.9, 0.7, BL, { top: Y }); }
  else { B(-0.3, 2.5, 1.1, 1.9, 0.5, 2.4, BL, { decL: [[0, 1.7 * u, 1.9 * u, 0.7 * u, Y]] }); B(-0.3, -0.5, 1.1, 1.9, 0.5, 2.4, BL); }
  B(0.2 + d * 0.3, 0.1 + d, 3.8, 2.2, 2.3, 2.2, R, { top: R2, decR: [[0.1 * u, 0.7 * u, 0.65 * u, 1.0 * u, '#FFFFFF'], [1.55 * u, 0.7 * u, 0.65 * u, 1.0 * u, '#FFFFFF'], [0.2 * u, 0.95 * u, 0.4 * u, 0.45 * u, BK], [1.7 * u, 0.95 * u, 0.4 * u, 0.45 * u, BK]], decL: [[1.0 * u, 0.7 * u, 0.9 * u, 1.0 * u, '#FFFFFF'], [1.3 * u, 0.95 * u, 0.4 * u, 0.45 * u, BK]] });
  B(2.4 + d * 0.3, 0.8 + d, 4.4, 1.0, 0.9, 0.9, BK); B(2.4 + d * 0.3, 0.8 + d, 3.9, 0.6, 0.9, 0.5, '#4A4260'); B(0.4, 0.9 + d, 6.0, 0.9, 0.7, 0.8, Y); }
function jukebox(S, G, on) { const x = 13.6, y = 12.6, w = 1.8, z = G(x, y); const f = [[0.2, 0.25, 1.4, 1.1, '#5A381E'], [0.35, 0.4, 0.45, 0.8, on ? '#FFD27A' : '#7A4E2B'], [1.0, 0.4, 0.45, 0.8, on ? '#6FD6F2' : '#7A4E2B'], [0.2, 1.45, 1.4, 0.12, '#C08A50']];
  S.box(x, y, z, w, w, 1.7, '#8A5A2E', { nojit: true, top: '#A9743C', decR: f, decL: f, decT: [[0.3, 0.8, 1.2, 0.2, '#1A1620']] });
  if (on) S.box(x + 0.35, y + 0.82, z + 1.7, 1.1, 0.16, 0.55, '#2A2436', { nojit: true, decL: [[0.35, 0.1, 0.4, 0.3, '#5BE0A0']] }); }
function discFloor(S, G, x, y) { const z = G(x, y) + 0.5; S.box(x, y, G(x, y), 2.2, 2.2, 0.02, '#1E2A20', { nojit: true, op: 0.35 }); S.box(x, y, z, 2.2, 2.2, 0.26, '#2A2436', { nojit: true, top: '#4A4168', fl: 1.1, fr: 1, decT: [[0.68, 0.68, 0.84, 0.84, '#5BE0A0'], [1.0, 1.0, 0.2, 0.2, '#1A1620'], [0.2, 0.3, 0.8, 0.1, '#9A92B8'], [1.2, 1.8, 0.8, 0.1, '#9A92B8'], [0.3, 0.2, 0.1, 0.6, '#9A92B8']] }); }
const NOTE = ['.XXXX', '.X..X', '.X..X', '.X..X', 'XX.XX', 'XX.XX'];
const notes = (list) => (v) => list.map(([x, y, z, c, k]) => { const [px, py] = P(v, x, y, z), q = v.s * 0.17 * (k || 1); return NOTE.map((r, j) => [...r].map((ch, i) => ch === 'X' ? `<rect x="${(px + i * q).toFixed(1)}" y="${(py + j * q).toFixed(1)}" width="${(q + 0.4).toFixed(1)}" height="${(q + 0.4).toFixed(1)}" fill="${c}"/>` : '').join('')).join(''); }).join('');
// small star sparkles around a prize (a page overlay, so the prize keeps its own colours)
const sparkle = (x, y, z, col) => (v) => { const [px, py] = P(v, x, y, z), q = v.s * 0.11, c = col || '#FFF2A8'; return [[-1.5, -0.9, 1.2], [1.4, -1.1, 1], [1.7, 0.7, 1.3], [-1.6, 0.9, 0.9], [0.1, -1.9, 0.9]].map(([a, b, k]) => { const cx = px + a * v.s, cy = py + b * v.s, r = q * k; return [[0, 0, c], [-1, 0, c], [1, 0, c], [0, -1, c], [0, 1, c], [0, -2, c], [0, 2, c], [-2, 0, c], [2, 0, c], [0, 0, '#FFFFFF']].map(([i, j, f]) => `<rect x="${(cx + (i - 0.5) * r).toFixed(1)}" y="${(cy + (j - 0.5) * r).toFixed(1)}" width="${(r + 0.4).toFixed(1)}" height="${(r + 0.4).toFixed(1)}" fill="${f}"/>`).join(''); }).join(''); };
const both = (...f) => (v) => f.filter(Boolean).map((g) => g(v)).join('');
const SHELF = [15.0, 6.2];
function shelf(S, G) { const [x, y] = SHELF, z = G(x, y); S.box(x, y, z, 1.6, 4.0, 1.1, '#7A4E2B', { nojit: true, top: '#A9743C', decR: [[0.2, 0.2, 1.6, 0.7, '#5A381E'], [2.2, 0.2, 1.6, 0.7, '#5A381E']] }); }
function jungle(o) { return { sky: o.sky || 'day', noClouds: true, view: JUNGLE_VIEW, trees: JTREES, bamboo: JBAMB, flowers: JFLOW, tunnels: [], glow: o.glow || null, glow2: o.glow2 || null, top: o.top || null,
  extra: (S, G) => {
    [[7.2, 9.0, 6.6, 2.4], [6.6, 5.0, 7.6, 2.8], [11.0, 4.9, 7.6, 3.0], [5.9, 13.3, 6.2, 2.0], [15.9, 4.4, 7.0, 2.4]].forEach(([x, y, z, h]) => S.box(x, y, z - h + 1, 0.14, 0.5, h, '#3E9440', { nojit: true, top: '#5BAA4C' })); // hanging vines
    [[8.0, 16.4], ...(o.shelf ? [] : [[16, 8]])].forEach(([x, y]) => S.box(x, y, G(x, y), 1, 1, 1, '#6FA82E', { nojit: true, top: '#8CC63E', decR: [[0.15, 0, 0.12, 1, '#4E7F20'], [0.45, 0, 0.12, 1, '#4E7F20'], [0.75, 0, 0.12, 1, '#4E7F20']], decL: [[0.15, 0, 0.12, 1, '#4E7F20'], [0.45, 0, 0.12, 1, '#4E7F20'], [0.75, 0, 0.12, 1, '#4E7F20']] })); // melons
    if (o.fireflies) [[7, 14, 5], [12, 6, 6], [16, 11, 4.6], [9, 16, 4], [15, 7, 7], [6, 10, 7], [17, 13, 6], [11, 17, 5]].forEach(([x, y, z], i) => S.box(x, y, z, 0.2, 0.2, 0.2, '#FFF08A', { nojit: true, fl: 1.1, fr: 1.1, sort: 80 + i }));
    if (o.jukebox) jukebox(S, G, o.jukebox === 'on');
    if (o.shelf) { shelf(S, G); const [hx, hy] = SHELF, z = G(hx, hy) + 1.1; heartBlock(S, hx + 0.25, hy + 0.4, z); S.box(hx + 0.65, hy + 2.65, z, 0.3, 0.3, 1.1, '#7FA8E8', { nojit: true, top: '#C4DCFF' }); coreBlock(S, hx + 0.2, hy + 2.2, z + 1.1); }
    if (o.bones) [[0, 0, 0.9, 0.2], [0.4, 0.5, 0.2, 0.9], [0.9, 0.2, 0.7, 0.2]].forEach(([a, b, w, d]) => S.box(o.bones[0] + a, o.bones[1] + b, G(...o.bones), w, d, 0.18, '#E9E4D6', { nojit: true, top: '#F4F0E4' }));
    if (o.disc) discFloor(S, G, ...o.disc);
    if (o.creeper) creeper(S, G, o.creeper);
    if (o.skeleton) mobber(S, G, Object.assign({ kind: 'skeleton', bow: true }, o.skeleton));
    if (o.parrot) parrot(S, G, o.parrot);
    if (o.arrow) arrow(S, ...o.arrow);
    (o.puff || []).forEach(([x, y, z]) => poof(S, x, y, G(x, y) + z));
    people(S, G, o); } }; }

module.exports = { openSea, reef, beach, hall, jungle, hmJungle, notes, sparkle, both };
