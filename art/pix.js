// Small pixel pictures drawn inside story scenes (thought bubbles, recipe bubbles).
// Prefers the hand-drawn 32x32 art: art/scene/{id}.svg, then art/items/{id}.svg when it is 32x32,
// and falls back to the 16x16 sprite from items.js.
const fs = require('fs'); const path = require('path');
const { ITEMS } = require('./items.js');
const { parse } = require('./items-locked.js');
const cache = {};
function art(id) {
  if (id in cache) return cache[id];
  for (const f of [path.join(__dirname, 'scene', id + '.svg'), path.join(__dirname, 'items', id + '.svg')]) {
    if (!fs.existsSync(f)) continue;
    const rects = parse(fs.readFileSync(f, 'utf8'), f);
    if (rects) return (cache[id] = { n: 32, rects });
  }
  const g = ITEMS[id]; if (!g) throw new Error('no picture for ' + id);
  return (cache[id] = sprite16(g));
}
// a 16x16 colour grid (from items.js) as one rect per pixel
function sprite16(g) { const rects = []; g.forEach((r, y) => r.forEach((c, x) => { if (c) rects.push({ x, y, w: 1, h: 1, fill: c }); })); return { n: 16, rects }; }
// SVG rects for a picture centred on (cx, cy), `size` px wide (the old 16x16 sprites used size = 16 * q)
function draw(id, cx, cy, size, opts) {
  const a = typeof id === 'string' ? (opts && opts.old ? sprite16(ITEMS[id]) : art(id)) : sprite16(id);
  const q = size / a.n, pad = a.n === 16 ? 0.4 : 0.3; let g = '';
  a.rects.forEach(r => { g += `<rect x="${(cx - size / 2 + r.x * q).toFixed(1)}" y="${(cy - size / 2 + r.y * q).toFixed(1)}" width="${(r.w * q + pad).toFixed(1)}" height="${(r.h * q + pad).toFixed(1)}" fill="${r.fill}"/>`; });
  return g;
}
module.exports = { draw, art };
