// Games area check (no real browser): node tools/test-games.js beta   (needs jsdom: npm i jsdom)
const { JSDOM, VirtualConsole } = require("jsdom"); const fs=require('fs'); const path=require('path');
const dir=process.argv[2]; let html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
html=html.replace('<script src="school.js"></script>', ()=>'<script>'+fs.readFileSync(path.join(dir,'school.js'),'utf8')+'</script>');
const vc=new VirtualConsole(); const errs=[]; vc.on('jsdomError',e=>{ if(!/navigation|Not implemented/i.test(e.message)) errs.push(e.message); }); vc.on('error',e=>errs.push(String(e)));
const dom=new JSDOM(html,{url:'http://localhost/beta/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){ w.localStorage.setItem('ori.channel','beta'); w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}}); w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); }});
const w=dom.window, d=w.document, $=id=>d.getElementById(id); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1; };
(async()=>{ await sleep(300);
  ok(errs.length===0,'no script errors '+errs.slice(0,3).join(' | '));
  ok(!$('gamesNew').hidden,'new tag shows before first visit');
  $('gamesBtn').click(); ok(!$('games').hidden && $('start').hidden,'games screen opens'); ok($('gamesNew').hidden,'new tag gone');
  ok(d.querySelectorAll('#gCards .gcard').length===4,'hall has 2 games + 2 coming soon');
  d.querySelector('[data-game="wordpick"]').click(); ok(!$('gLevels').hidden,'level pick opens'); ok(d.querySelectorAll('.gstep').length===4,'4 levels');
  for(const n of [2,5]){
    d.querySelector(`.gstep[data-n="${n}"]`).click(); ok(!$('gPlay').hidden,'play opens n='+n);
    for(let k=0;k<5;k++){ const word=$('gWord').textContent; const fr=[...d.querySelectorAll('.gframe')]; ok(fr.length===n,`word ${k+1} "${word}" has ${fr.length} pictures`);
      const ids=fr.map(f=>f.dataset.id); const names=ids.map(id=>w.eval('ITEM')[id].name); ok(names.filter(x=>x===word).length===1,'exactly one matches: '+ids.join(','));
      const wrong=fr.find(f=>w.eval('ITEM')[f.dataset.id].name!==word); if(k===0){ wrong.click(); ok(wrong.classList.contains('bad'),'wrong tap shows red'); ok($('gBub').textContent.includes('נַסֵּה'),'Ori says try again'); await sleep(950); ok(wrong.classList.contains('out'),'wrong frame set aside'); }
      fr.find(f=>w.eval('ITEM')[f.dataset.id].name===word).click(); ok(d.querySelector('.gframe.good'),'right tap shows green'); await sleep(1000);
    }
    ok(!$('gDone').hidden,'round end shows'); ok(d.querySelectorAll('#gHot img').length===5,'hotbar full');
    $('gLevel').click();
  }
  const saved=JSON.parse(w.localStorage.getItem('ori.games.wordpick')); ok(saved.rounds[2]===1&&saved.rounds[5]===1,'rounds saved '+JSON.stringify(saved.rounds));
  ok(Object.values(saved.words).some(r=>r.miss>=1),'miss saved');
  ok(d.querySelector('.gstep[data-n="2"] .won'),'level 2 shows done mark');
  /* game 2: pairs */
  $('gBack1').click(); ok(!$('gHall').hidden,'back to hall');
  d.querySelector('[data-game="pairs"]').click(); ok(!$('g2Sets').hidden,'pairs: set pick opens');
  const sets=[...d.querySelectorAll('#g2SetList .g2set')]; ok(sets.length===6,'6 word sets (mine + 5 vowels)');
  ok(!d.querySelector('[data-set="u"]').disabled,'shuruk set open'); ok(!d.querySelector('[data-set="o"]').disabled,'holam set open');
  const lv=s=>{ d.querySelector(`[data-set="${s}"]`).click(); const r=JSON.stringify([...d.querySelectorAll('#g2Steps .gstep')].map(b=>b.disabled)); $('g2Back2').click(); return r; };
  for(const s of ['a','i','e','o']) ok(lv(s)==='[false,false,false,false]',s+' set: every card count open');
  ok(lv('u')==='[false,false,false,true]','shuruk (9 words): up to 12 cards');
  /* every vowel-set picture file exists */
  const VW=w.eval('PAIRS_VOWELS'); const missing=VW.flatMap(v=>v.words).filter(([,k,id])=>!fs.existsSync(path.join(dir, k==='i'?`art/items/${id}.svg`:`art/cues/${id}.svg`))); ok(missing.length===0,'all vowel pictures exist '+missing.map(m=>m[2]).join(','));
  d.querySelector('[data-set="i"]').click(); ok(!$('g2Lev').hidden,'card count opens');
  $('g2Back2').click(); ok(!$('g2Sets').hidden,'back to sets');
  const tap=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  async function playBoard(n, mistake){
    const cs=[...d.querySelectorAll('#g2Board .g2c')]; ok(cs.length===n,`board has ${cs.length} cards`);
    const keys=[...new Set(cs.map(c=>c.dataset.k))]; ok(keys.length===n/2 && keys.every(k=>cs.filter(c=>c.dataset.k===k&&c.dataset.t==='w').length===1 && cs.filter(c=>c.dataset.k===k&&c.dataset.t==='p').length===1),'each word has exactly one picture');
    const words=cs.filter(c=>c.dataset.t==='w').map(c=>c.textContent); ok(new Set(words).size===words.length,'no repeated word');
    if(mistake){ const w1=cs.find(c=>c.dataset.t==='w'), w2=cs.find(c=>c.dataset.t==='w'&&c!==w1), wp=cs.find(c=>c.dataset.t==='p'&&c.dataset.k!==w1.dataset.k);
      tap(w1); ok(w1.classList.contains('sel'),'tap selects'); tap(w2); ok(w2.classList.contains('sel')&&!w1.classList.contains('sel'),'second word moves the selection');
      tap(w1); tap(wp); ok(w1.classList.contains('bad')&&wp.classList.contains('bad'),'wrong pair shakes red'); await sleep(750); ok(!w1.classList.contains('bad')&&!w1.classList.contains('gone'),'wrong pair goes back'); }
    for(const k of keys){ const p=cs.find(c=>c.dataset.k===k&&c.dataset.t==='p'), q=cs.find(c=>c.dataset.k===k&&c.dataset.t==='w'); tap(p); tap(q); ok(p.classList.contains('good')&&q.classList.contains('good'),'match '+q.textContent); }
    await sleep(500); ok(cs.every(c=>c.classList.contains('gone')),'board cleared'); }
  $('g2Back2').click(); d.querySelector('[data-set="u"]').click(); d.querySelector('#g2Steps [data-n="12"]').click(); await playBoard(12,false); await sleep(600); ok(!$('g2Done').hidden,'shuruk 12-card round ends'); $('g2Level').click(); $('g2Back2').click();
  d.querySelector('[data-set="e"]').click(); d.querySelector('#g2Steps [data-n="4"]').click(); ok(!$('g2Play').hidden,'pairs play opens');
  for(let b=0;b<3;b++){ await playBoard(4, b===0); await sleep(b<2?2100:600); }
  ok(!$('g2Done').hidden,'pairs round end after 3 boards of 4');
  $('g2Level').click(); d.querySelector('#g2Steps [data-n="20"]').click(); await playBoard(20,false); await sleep(600); ok(!$('g2Done').hidden,'20-card board ends the round');
  $('g2ToHall').click(); d.querySelector('[data-game="pairs"]').click(); d.querySelector('[data-set="mine"]').click(); d.querySelector('#g2Steps [data-n="12"]').click(); await playBoard(12,true); await sleep(600);
  const ps=JSON.parse(w.localStorage.getItem('ori.games.pairs')); ok(ps.rounds['e:4']===1&&ps.rounds['e:20']===1&&ps.rounds['mine:12']===1&&ps.rounds['u:12']===1,'pairs rounds saved '+JSON.stringify(ps.rounds));
  ok(Object.values(ps.words).some(r=>r.miss>=1),'pairs miss saved');
  ok(JSON.parse(w.localStorage.getItem('ori.games.wordpick')).rounds[2]===1,'game 1 save untouched');
  $('g2Home3').click(); ok(!$('start').hidden && $('games').hidden,'pairs home returns');
  $('gamesBtn').click(); d.querySelector('[data-game="wordpick"]').click();
  $('gHome2').click(); ok(!$('start').hidden && $('games').hidden,'home returns');
  $('roomBtn').click(); ok(!$('room').hidden && $('games').hidden,'room opens');
  ok(errs.length===0,'still no errors '+errs.slice(0,3).join(' | '));
  process.exit();
})();
