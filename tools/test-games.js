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
  ok(d.querySelectorAll('#gCards .gcard').length===4,'hall has 1 game + 3 coming soon');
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
  ok(Object.values(saved.words).some(r=>r.miss===1),'miss saved');
  ok(d.querySelector('.gstep[data-n="2"] .won'),'level 2 shows done mark');
  $('gHome2').click(); ok(!$('start').hidden && $('games').hidden,'home returns');
  $('roomBtn').click(); ok(!$('room').hidden && $('games').hidden,'room opens');
  ok(errs.length===0,'still no errors '+errs.slice(0,3).join(' | '));
  process.exit();
})();
