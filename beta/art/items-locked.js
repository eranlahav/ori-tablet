// Hand-drawn 32x32 item icons (voxel style) and their locked silhouettes.
// The 32x32 icons in art/items/{id}.svg are the source art: they are drawn by hand, not generated.
// This script makes art/items/{id}-locked.svg from each of them: the same shape in two dark tones
// (edge pixels darker), the way the room shows an item Ori has not found yet.
//
// Usage:
//   node art/items-locked.js                 -> rewrites every {id}-locked.svg for the 32x32 icons
//   node art/items-locked.js --from DIR      -> first imports DIR/{id}.svg (32x32, rect-only pixel art)
//                                               into art/items/{id}.svg, keeping only the <rect> pixels,
//                                               then writes the locked versions
// The older 16x16 sprites in items.js are still used inside story scenes; items.js no longer
// overwrites any icon that is already a 32x32 drawing.
const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, 'items');
const N = 32, EDGE = '#140F1C', FILL = '#2E2640';
const HEX = /^#[0-9A-Fa-f]{6}$/;

function parse(src, file) {
  if (!/viewBox="0 0 32 32"/.test(src)) return null;
  const rects = []; const re = /<rect\b([^>]*)\/>/g; let m;
  while ((m = re.exec(src))) {
    const a = {}; m[1].replace(/([a-z-]+)="([^"]*)"/g, (_, k, v) => { a[k] = v; });
    const r = { x: +a.x, y: +a.y, w: +a.width, h: +a.height, fill: a.fill };
    if (![r.x, r.y, r.w, r.h].every(Number.isInteger) || r.x < 0 || r.y < 0 || r.x + r.w > N || r.y + r.h > N || !HEX.test(r.fill))
      throw new Error(`${file}: unexpected rect ${m[0].slice(0, 80)}`);
    rects.push(r);
  }
  if (!rects.length) throw new Error(`${file}: no pixels`);
  return rects;
}
const toSvg = rects => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">` +
  rects.map(r => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"/>`).join('') + `</svg>\n`;

function locked(rects) {
  const g = Array.from({ length: N }, () => Array(N).fill(false));
  rects.forEach(r => { for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) g[y][x] = true; });
  const on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && g[y][x];
  const out = [];
  for (let y = 0; y < N; y++) { let run = null;
    for (let x = 0; x <= N; x++) {
      const c = on(x, y) ? ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !on(x + a, y + b)) ? EDGE : FILL) : null;
      if (run && run.fill === c) { run.w++; continue; }
      if (run) out.push(run); run = c ? { x, y, w: 1, h: 1, fill: c } : null;
    } }
  return out;
}

if (require.main === module) {
  const i = process.argv.indexOf('--from');
  if (i > 0) { const from = process.argv[i + 1]; let n = 0;
    for (const f of fs.readdirSync(from).filter(f => /^[a-z0-9]+\.svg$/.test(f))) {
      const rects = parse(fs.readFileSync(path.join(from, f), 'utf8'), f);
      if (!rects) throw new Error(`${f}: not a 32x32 icon`);
      fs.writeFileSync(path.join(DIR, f), toSvg(rects)); n++;
    }
    console.log(`imported ${n} icons from ${from}`);
  }
  let n = 0;
  for (const f of fs.readdirSync(DIR).filter(f => /^[a-z0-9]+\.svg$/.test(f))) {
    const rects = parse(fs.readFileSync(path.join(DIR, f), 'utf8'), f);
    if (!rects) continue;
    fs.writeFileSync(path.join(DIR, f.replace('.svg', '-locked.svg')), toSvg(locked(rects))); n++;
  }
  console.log(`${n} locked icons`);
}
module.exports = { parse, locked, toSvg };
