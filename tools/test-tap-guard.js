// Tap-guard check for the reading screen (stable and beta), at the tablet viewport 1164x777 and 777x1164.
// Run from the repo root: `python3 -m http.server 8765 &` then `node tools/test-tap-guard.js` (needs Playwright).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
for (const path of ['', 'beta/']) { for (const [W, H] of [[1164, 777], [777, 1164]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:8765/${path}index.html?${path ? 'beta' : 'stable'}`); await p.waitForTimeout(1000); await p.click('#startNoRec'); await p.waitForTimeout(600);
  const st = () => p.evaluate(() => ({ page: S.page, wi: S.wi, ui: S.ui, phase: S.phase, ign: S.events.filter(e => e.type === 'tap_ignored').length, marks: S.events.filter(e => e.type === 'mark').length }));
  const tag = `[${path || 'stable/'} ${W}x${H}]`;
  // 1. stray double tap on a unit: second tap lands on the next step and must be ignored
  const a = await st(); await p.click('#bOk'); await p.click('#bOk'); const c = await st();
  ok(c.marks === a.marks + 1 && c.ign === a.ign + 1, `${tag} double tap on a unit counts once (marks ${a.marks}->${c.marks}, ignored ${c.ign})`);
  // 2. a normal tap after a pause still works
  await p.waitForTimeout(500); await p.click('#bOk'); const d = await st(); ok(d.marks === c.marks + 1, `${tag} tap after 500 ms is accepted`);
  // 3. read on to the page end, tapping slowly
  for (let i = 0; i < 20 && !(await p.isVisible('#barEnd')); i++) { await p.waitForTimeout(450); if (await p.isVisible('#bOk')) await p.click('#bOk').catch(() => {}); }
  await p.waitForFunction(() => S.phase === 'pageEnd', null, { timeout: 8000 });
  const e = await st(); await p.click('#bNext'); const f = await st();
  ok(f.page === e.page && f.phase === 'pageEnd' && f.ign === e.ign + 1, `${tag} immediate tap on page end is ignored (page stays ${f.page + 1})`);
  ok(await p.evaluate(() => document.getElementById('barEnd').classList.contains('wait')), `${tag} page-end bar is dimmed while guarded`);
  await p.waitForTimeout(1000); ok(!(await p.evaluate(() => document.getElementById('barEnd').classList.contains('wait'))), `${tag} dimming clears after the guard`);
  await p.click('#bNext'); await p.waitForTimeout(200); const g = await st(); ok(g.page === e.page + 1, `${tag} tap after 1 s goes to page ${g.page + 1}`);
  const last = await p.evaluate(() => S.events.filter(x => x.type === 'mark').slice(-1)[0]); ok(last.outcome === 'sentence_correct' && last.ms_on_step >= 900, `${tag} sentence mark logged with ms_on_step ${last.ms_on_step}`);
  ok(errs.length === 0, `${tag} no page errors ${errs.join('; ')}`); await ctx.close(); } }
await b.close(); console.log(fail ? `${fail} FAILED` : 'ALL PASSED'); process.exit(fail ? 1 : 0); })();
