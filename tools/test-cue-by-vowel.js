// A drawing for each vowel of a letter (no real browser): node tools/test-cue-by-vowel.js beta   (needs jsdom: npm i jsdom)
// Every פ with a dagesh in the stories shows the drawing of its own vowel, everything else shows what it showed before, and Ori's own choice is kept.
const { JSDOM, VirtualConsole } = require("jsdom"); const fs=require('fs'); const path=require('path');
const dir=process.argv[2]||'beta'; const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1; };
const src=fs.readFileSync(path.join(dir,'index.html'),'utf8').replace('<script src="school.js"></script>', ()=>'<script>'+fs.readFileSync(path.join(dir,'school.js'),'utf8')+'</script>');
const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>{ if(!/navigation|Not implemented/i.test(e.message)) errs.push(e.message); });
const open=async(saved={})=>{ const w=new JSDOM(src,{url:'http://localhost/'+dir+'/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){ w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}}); w.HTMLMediaElement.prototype.play=()=>Promise.resolve();
  for(const k in saved) w.localStorage.setItem(k,JSON.stringify(saved[k])); }}).window; await new Promise(r=>setTimeout(r,250)); return w; };
const FILE={i:'pizza',a:'cow',e:'flower',o:'popcorn',u:'purim',s:'piano'};
(async()=>{
  let w=await open(); const items=t=>w.eval(`cueItems(${JSON.stringify(t)})`), img=(t,n=0)=>{ const d=w.document.createElement('div'); d.innerHTML=w.eval(`cueHTML(cueItems(${JSON.stringify(t)})[${n}],false)`); return d.firstElementChild; };
  for(const [t,v,m] of [['פִּי','i','פִּ'],['פָּ','a','פָּ'],['פַּת','a','פַּ'],['פֶּר','e','פֶּ'],['פֵּל','e','פֵּ'],['פּוֹר','o','פּוֹ'],['פֹּה','o','פֹּ'],['פּוּד','u','פּוּ'],['פֻּ','u','פֻּ'],['פְּ','s','פְּ']]){
    const c=img(t); ok(c.querySelector('img').getAttribute('src').endsWith('/'+FILE[v]+'.svg') && c.querySelector('.dl').textContent.normalize('NFC')===m.normalize('NFC'), `${t} shows ${FILE[v]} and the letter as ${m}`); }
  for(const o of w.eval('Object.values(CUE_BY_VOWEL).flatMap(x=>Object.values(x)).map(o=>o.img)')) ok(fs.existsSync(path.join(dir,o)),'there is '+o);
  ok(items('פָר')[0].type==='rafe','פ without a dagesh keeps its own card');
  // the whole of the stories, against the choice alone
  let pe=0, other=0, bad=[]; const units=w.eval('STORIES.flatMap(b=>b.pages.flatMap(p=>p.words.flatMap(x=>x[1])))');
  for(const u of units) for(const it of items(u)){ const h=w.eval(`cueHTML(${JSON.stringify(it)},false)`); w.eval('settings.byVowel="off"'); const old=w.eval(`cueHTML(${JSON.stringify(it)},false)`); w.eval('settings.byVowel="on"');
    if(it.type==='letter' && it.letter==='פ'){ pe++; if(!h.includes('/'+FILE[it.v]+'.svg')) bad.push(u); } else { other++; if(h!==old) bad.push(u); } }
  ok(pe>80 && !bad.length,`in the stories: ${pe} times פ by its vowel, ${other} other cues unchanged ${bad.slice(0,5)}`);
  // reading: a touch on the card explains with the same word, and the small button opens the same drawing
  w.eval('setBook(27); startPage=0; begin(false); gotoPage(0)');
  w.eval('S.wi=0;S.ui=0'); const put=t=>{ w.document.getElementById('stageEl').innerHTML=w.eval(`cueHTML(cueItems(${JSON.stringify(t)})[0],false)`); return w.document.querySelector('#stageEl .card'); };
  put('פָּ').click(); ok(/פָּרָה/.test(w.document.getElementById('cueTip').textContent.normalize('NFC')) || w.document.getElementById('cueTip').textContent.normalize('NFC').includes('פָּרָה'.normalize('NFC')),'a touch on the card says cow');
  w.eval('settings.cues="fade"; reads["פ"]=9'); put('פּוֹ').click(); ok(w.document.querySelector('#stageEl img').getAttribute('src').endsWith('popcorn.svg'),'the faded card opens popcorn'); w.document.querySelector('#stageEl [data-cue]').click(); ok(w.document.getElementById('cueTip').textContent.normalize('NFC').includes('פּוֹפְּקוֹרְן'.normalize('NFC')),'and its touch says popcorn');
  // Ori's saved choice
  w=await open({'ori.t3.cueChoice':{'פ':'teacher'},'ori.t3.settings':{color:'tint'}}); ok(img('פִּי').innerHTML.includes('pizza.svg'),'a saved choice: the drawing by vowel stands in its place');
  ok(JSON.parse(w.localStorage.getItem('ori.t3.cueChoice'))['פ']==='teacher','and the choice stays saved');
  w.document.querySelector('[data-set="byVowel"] [data-v="off"]').click(); ok(img('פִּי').innerHTML.includes('cues/pe.png'),'one drawing: his choice is back'); ok(JSON.parse(w.localStorage.getItem('ori.t3.settings')).byVowel==='off','the switch is saved');
  w.eval('openCuePick("פ")'); ok(!w.document.getElementById('cpBody').textContent.includes('ציור לכל תנועה'),'no line in the picker when it is off'); w.eval('settings.byVowel="on"; paintCuePick()'); ok(w.document.getElementById('cpBody').textContent.includes('ציור לכל תנועה'),'a line in the picker when it is on');
  ok(errs.length===0,'no script errors '+errs.slice(0,3).join(' | ')); process.exit();
})();
