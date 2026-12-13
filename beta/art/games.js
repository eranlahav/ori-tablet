// Games area art (2026-12-14): backdrops only, the buttons, words and frames are HTML on top.
// Same voxel style as the stories. Based on the first sketch for the games area.
// Usage: node art/games.js  -> writes art/games/{hall,world,world-cheer,meadow}.svg and prints overlay positions.
const fs = require('fs'), path = require('path');
const { Scene, hash } = require('./voxel.js');
const ST = require('./stories.js');
const OUT = path.join(__dirname, 'games'); fs.mkdirSync(OUT, { recursive: true });
const C30 = Math.cos(Math.PI / 6);
const xy = (u, v) => [(u + v) / 2, (v - u) / 2];
const proj = (v, u, w, z) => { const [x, y] = xy(u, w); return [v.cx + (x - y) * C30 * v.s, v.cy + (x + y) * .5 * v.s - z * v.s]; };

// a band of blocks that runs across the screen: u is screen-horizontal, v goes into the screen
function bandScene({ u0, u1, v0, v1, hf, topf, ragged = true }) {
  const S = new Scene(), Hm = new Map();
  for (let x = -40; x <= 40; x++) for (let y = -40; y <= 40; y++) { const u = x - y, v = x + y; if (u < u0 || u > u1 || v < v0 || v > v1) continue;
    const h = hf ? hf(u, v) : 2; Hm.set(x + ',' + y, h); const low = ragged ? -Math.floor(hash(x, y, 9) * 2.6) : 0;
    for (let z = low; z < h; z++) S.vox(x, y, z, z === h - 1 ? topf(u, v, x, y) : (z < h - 2 - (hash(x, y, 3) > .5) ? ST.pick(ST.STONE, hash(x, y, z)) : ST.DIRT), z === h - 1 && topf.lip ? { lip: true, side: ST.DIRT } : {}); }
  const G = (x, y) => Hm.get(Math.round(x) + ',' + Math.round(y)) || 2;
  return { S, G };
}
const grassTop = Object.assign((u, v, x, y) => ST.pick(ST.GRASS, hash(x, y, 1)), { lip: true });
const stoneTop = (u, v, x, y) => ST.pick(['#6E6A7C', '#77738A', '#676377', '#7D7990'], hash(x, y, 1));
const plankTop = (u, v, x, y) => ST.pick(['#B5854A', '#A97A42', '#BE8E52'], hash(x, y, 1));
function tree(S, G, u, v, th = 3) { const [x, y] = xy(u, v), z0 = G(x, y); for (let i = 0; i < th; i++) S.vox(x, y, z0 + i, '#7A4E2B');
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = 0; dz < 2; dz++) { if (dz === 1 && Math.abs(dx) + Math.abs(dy) === 2) continue; if (dx === 0 && dy === 0 && dz === 0) continue; S.vox(x + dx, y + dy, z0 + th - 1 + dz, ST.pick(ST.LEAF, hash(x + dx, y + dy, dz))); }
  S.vox(x, y, z0 + th + 1, ST.LEAF[1]); }
function torch(S, x, y, z) { S.box(x + .4, y + .4, z, .2, .2, .8, '#7A4E2B', { nojit: true }); S.box(x + .33, y + .33, z + .8, .34, .34, .34, '#F2A541', { nojit: true, top: '#FFF2C4', fl: 1.1, fr: 1 }); }
const body = (S, W, H, v, light) => S.render({ W, H, s: v.s, cx: v.cx, cy: v.cy, bg: '', light: light || ST.LIGHT.day }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
function cloud(x, y, k = 1, op = .9) { return `<g opacity="${op}" fill="#FFF6E6"><rect x="${x}" y="${y}" width="${150 * k}" height="${26 * k}"/><rect x="${x + 30 * k}" y="${y - 20 * k}" width="${80 * k}" height="${22 * k}"/><rect x="${x + 20 * k}" y="${y + 24 * k}" width="${100 * k}" height="${8 * k}" fill="#D9C8D6"/></g>`; }
const pixStar = (cx, cy, u, col) => `<g fill="${col}"><rect x="${cx - u / 2}" y="${cy - u * 1.5}" width="${u}" height="${u * 3}"/><rect x="${cx - u * 1.5}" y="${cy - u / 2}" width="${u * 3}" height="${u}"/></g>`;
const svg = (W, H, defs, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${inner}</svg>`;
const SKY_DAY = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E9BDC"/><stop offset=".6" stop-color="#8CC8EE"/><stop offset="1" stop-color="#CDEBF7"/></linearGradient>`;
const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
const report = {};

/* ---------- game world: grass strip, Ori on the right, an empty wooden sign for the word ---------- */
const GW = 1240, GH = 420;
function world({ cheer, sign }) {
  const v = { s: 34, cx: 620, cy: 280 };
  const { S, G } = bandScene({ u0: -19, u1: 19, v0: 0, v1: 5, topf: grassTop, hf: () => 2 });
  tree(S, G, -14, 0, 2); tree(S, G, -18, 2, 2);
  { const [x, y] = xy(17, 3); ST.chest(S, G, { x, y, open: !!cheer }); }
  { const [x, y] = xy(-10, 4); S.vox(x, y, 2, '#8F8C97', { decT: [[.3, .3, .4, .4, ST.DIAM]] }); }
  const [ox, oy] = xy(11.6, 4.4); ST.person(S, G, { x: ox, y: oy, kind: 'ori', arms: cheer ? 'up' : 'down', scale: .38 });
  const ground = proj(v, 0, 2, 2)[1];
  let s = `<rect width="${GW}" height="${GH}" fill="url(#sky)"/>` + cloud(1000, 170, .9) + cloud(40, 150, .8, .8) + cloud(820, 290, .5, .6) + body(S, GW, GH, v);
  if (sign) { // board: centre x, top, w, h (the word is HTML, laid on the board's inside)
    const cx = 570, top = 40, w = 540, h = 190, x = cx - w / 2;
    for (const px of [cx - w * .3, cx + w * .3]) s += `<rect x="${px - 13}" y="${top + h - 6}" width="26" height="${ground - top - h + 12}" fill="#7A4E2B"/><rect x="${px + 3}" y="${top + h - 6}" width="10" height="${ground - top - h + 12}" fill="#5F3B1F"/>`;
    s += `<rect x="${x + 4}" y="${top + 12}" width="${w - 8}" height="${h}" rx="6" fill="#000" opacity=".25"/><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="6" fill="#7A4E2B"/><rect x="${x + 10}" y="${top + 10}" width="${w - 20}" height="${h - 20}" fill="url(#wood)"/>`;
    for (let i = 1; i < 4; i++) s += `<rect x="${x + 10}" y="${top + 10 + i * (h - 20) / 4 - 1.5}" width="${w - 20}" height="3" fill="#C99A58" opacity=".7"/>`;
    for (const [nx, ny] of [[x + 22, top + 22], [x + w - 30, top + 22], [x + 22, top + h - 30], [x + w - 30, top + h - 30]]) s += `<rect x="${nx}" y="${ny}" width="8" height="8" fill="#5F3B1F"/>`;
    report.sign = { left: pct(x + 10, GW), top: pct(top + 10, GH), width: pct(w - 20, GW), height: pct(h - 20, GH) };
  }
  const head = proj(v, 11.6, 4.4, 2 + 5.2 * .38 * 1.0);
  report.ori = { x: pct(head[0], GW), y: pct(head[1] - 30, GH) };
  return svg(GW, GH, SKY_DAY + `<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C58A"/><stop offset="1" stop-color="#D9AE6E"/></linearGradient>`, s);
}

/* ---------- games hall: a night room with stations; station 1 (right) lit, the rest waiting ---------- */
const HW = 1240, HH = 520, STATIONS = 4;
function hall() {
  const v = { s: 40, cx: 620, cy: 330 };
  const us = [10.5, 3.5, -3.5, -10.5];
  const { S, G } = bandScene({ u0: -17, u1: 17, v0: 0, v1: 6, ragged: false, topf: (u, w, x, y) => ((Math.abs(x) + Math.abs(y)) % 2 ? plankTop : stoneTop)(u, w, x, y), hf: () => 2 });
  // back wall, 4 blocks high, with a darker top row
  for (let u = -17; u <= 17; u++) { const [x, y] = xy(u, u % 2 ? -1 : 0); for (let z = 2; z < 6; z++) S.vox(x, y, z, z === 5 ? '#3A3450' : ST.pick(['#4A4460', '#514A68', '#443E58'], hash(x, y, z))); }
  us.forEach((u, i) => { const [x, y] = xy(Math.round(u - .5), Math.round(u - .5) % 2 ? 1 : 2); const live = i < 1;
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) S.vox(x + dx, y + dy, 2, live ? '#E9C24C' : '#5B566B', live ? { top: '#F6DA78' } : {});
    ST.chest(S, () => 3, { x: x + .5, y: y + .5, open: live });
    if (live) ST.gem(S, x + .8, y + .8, 4.5, 1.1);
  });
  // torches between the stations, on the floor in front of the wall
  [14, 7, 0, -7, -14].forEach(u => { const [x, y] = xy(u, 1); torch(S, x, y, 2); });
  const [ox, oy] = xy(7, 5.8); ST.person(S, G, { x: ox, y: oy, kind: 'ori', scale: .3 });
  let s = `<rect width="${HW}" height="${HH}" fill="url(#skyN)"/>`;
  for (let i = 0; i < 70; i++) { const sx = 20 + hash(i, 1) * 1200, sy = 14 + hash(i, 2) * 90; s += pixStar(sx, sy, 2 + Math.round(hash(i, 3) * 2), '#E9DDF5'); }
  s += body(S, HW, HH, v, ST.LIGHT.night);
  [14, 7, 0, -7, -14].forEach(u => { const [gx, gy] = proj(v, u, 1 + .5, 3); s += `<circle cx="${gx}" cy="${gy}" r="60" fill="#FFD27A" opacity=".18" filter="url(#b)"/>`; });
  const [gx, gy] = proj(v, us[0], 3, 4); s += `<circle cx="${gx}" cy="${gy - 20}" r="140" fill="#FFD27A" opacity=".26" filter="url(#b)"/>`;
  report.hall = us.map(u => pct(proj(v, u, 3, 2)[0], HW));
  return svg(HW, HH, `<linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15122A"/><stop offset=".6" stop-color="#2A2248"/><stop offset="1" stop-color="#4A3566"/></linearGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>`, s);
}

fs.writeFileSync(path.join(OUT, 'world.svg'), world({ sign: true }));
fs.writeFileSync(path.join(OUT, 'world-cheer.svg'), world({ sign: true, cheer: true }));
fs.writeFileSync(path.join(OUT, 'meadow.svg'), world({ sign: false }));
fs.writeFileSync(path.join(OUT, 'hall.svg'), hall());
console.log(JSON.stringify(report, null, 1));
