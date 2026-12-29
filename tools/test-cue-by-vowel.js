// A drawing for each vowel of a letter (no real browser): node tools/test-cue-by-vowel.js beta   (needs jsdom: npm i jsdom)
// Every letter in the stories shows the drawing of its own vowel. A letter that closes a syllable, a vowel with no drawing, finals and soft ב/כ/פ show what they showed before.
// The switch: all the letters / only פ / none. Ori's own choice is kept.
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
  // the table: a picture file for each, one word per picture, and each word opens with its own letter and vowel
  const T=w.eval('Object.entries(CUE_BY_VOWEL).flatMap(([L,x])=>Object.entries(x).map(([v,o])=>[L,v,o.img,o.word,cueItems(o.word)[0]]))');
  const lost=T.filter(t=>!fs.existsSync(path.join(dir,t[2]))), wrong=T.filter(([L,v,,,it])=>!it || it.type!=='letter' || it.letter!==L || it.v!==v);
  ok(T.length===97 && !lost.length,`${T.length} drawings by vowel, all there ${lost.map(t=>t[2])}`); ok(!wrong.length,'each word opens with its own letter and vowel '+wrong.map(t=>t[3]));
  ok(new Set(T.map(t=>t[2])).size===T.length,'no picture stands for two sounds');
  for(const [t,n,f] of [['בִּ',0,'cues/building'],['בַּר',0,'cues/house'],['רוֹ',0,'cues/robot'],['רְ',0,'cues/street'],['שְׁ',0,'cues/puddle'],['אוֹ',0,'cues/ori'],['לוֹ',0,'cues/nohead'],['לֹא',0,'cues/nohead'],['הוּ',0,'cues/hoop'],['כַּ',0,'cues/ball'],['מֶל',0,'cues/king'],['חֲ',0,'cues/cat']]) ok(img(t,n).innerHTML.includes('/'+f+'.svg'),`${t} shows ${f}`);
  const same=(t,n,why)=>{ const a=img(t,n).outerHTML; w.eval('settings.byVowel="off"'); const b=img(t,n).outerHTML; w.eval('settings.byVowel="on"'); ok(a===b,`${t}: ${why}`); };
  same('בַּר',2,'ר that closes keeps the picture of today'); same('תַרְ',2,'also with a shva'); same('רוּחַ',2,'ח after its patah closes'); same('וְ',0,'no drawing yet, the picture of today'); same('יִ',0,'no drawing yet, the picture of today');
  ok(items('שִׂים')[0].type==='vowel' && !items('ג׳וֹ').some(i=>i.type==='letter'),'שׂ and ג׳ do not get the drawings of שׁ and ג');
  ok(items('פָר')[0].type==='rafe','פ without a dagesh keeps its own card');
  // the whole of the stories, against the choice alone
  const tab={}; T.forEach(([L,v,f])=>tab[L+v]=f);
  const units=w.eval('STORIES.flatMap(b=>b.pages.flatMap(p=>p.words.flatMap(x=>x[1])))'), n={by:0,close:0,none:0,rest:0,pe:0}, bad=[], badPe=[];
  const under=(it,m)=>{ w.eval(`settings.byVowel="${m}"`); return w.eval(`cueHTML(${JSON.stringify(it)},false)`); };
  for(const u of units) for(const it of items(u)){ const off=under(it,'off'), pe=under(it,'pe'), on=under(it,'on'), f=it.type==='letter' && it.v && tab[it.letter+it.v];
    if(f){ n.by++; if(!on.includes(`"${f}"`) || !on.includes(`data-v="${it.v}"`)) bad.push(u); } else { n[it.type!=='letter'?'rest':it.v?'none':'close']++; if(on!==off) bad.push(u); }
    if(it.letter==='פ' && it.type==='letter'){ n.pe++; if(pe!==on) badPe.push(u); } else if(pe!==off) badPe.push(u); }
  ok(n.by>1500 && !bad.length,`in the stories: ${n.by} letters by their vowel, ${n.close} closing, ${n.none} with no drawing yet, ${n.rest} other cues, the last three unchanged ${bad.slice(0,5)}`);
  ok(n.pe>80 && !badPe.length,`only פ: ${n.pe} times פ by its vowel and nothing else ${badPe.slice(0,5)}`);
  // reading: a touch on the card explains with the same word, and the small button opens the same drawing
  w.eval('setBook(27); startPage=0; begin(false); gotoPage(0)');
  w.eval('S.wi=0;S.ui=0'); const put=t=>{ w.document.getElementById('stageEl').innerHTML=w.eval(`cueHTML(cueItems(${JSON.stringify(t)})[0],false)`); return w.document.querySelector('#stageEl .card'); };
  put('פָּ').click(); ok(/פָּרָה/.test(w.document.getElementById('cueTip').textContent.normalize('NFC')) || w.document.getElementById('cueTip').textContent.normalize('NFC').includes('פָּרָה'.normalize('NFC')),'a touch on the card says cow');
  w.eval('settings.cues="fade"; reads["פ"]=9'); put('פּוֹ').click(); ok(w.document.querySelector('#stageEl img').getAttribute('src').endsWith('popcorn.svg'),'the faded card opens popcorn'); w.document.querySelector('#stageEl [data-cue]').click(); ok(w.document.getElementById('cueTip').textContent.normalize('NFC').includes('פּוֹפְּקוֹרְן'.normalize('NFC')),'and its touch says popcorn');
  // Ori's saved choice
  w=await open({'ori.t3.cueChoice':{'פ':'teacher'},'ori.t3.settings':{color:'tint'}}); ok(img('פִּי').innerHTML.includes('pizza.svg'),'a saved choice: the drawing by vowel stands in its place');
  ok(JSON.parse(w.localStorage.getItem('ori.t3.cueChoice'))['פ']==='teacher','and the choice stays saved');
  w.document.querySelector('[data-set="byVowel"] [data-v="off"]').click(); ok(img('פִּי').innerHTML.includes('cues/pe.png'),'one drawing: his choice is back'); ok(JSON.parse(w.localStorage.getItem('ori.t3.settings')).byVowel==='off','the switch is saved');
  w.document.querySelector('[data-set="byVowel"] [data-v="pe"]').click(); ok(img('פִּי').innerHTML.includes('pizza.svg') && img('רִי').innerHTML.includes('cues/resh.png'),'the middle choice: פ by its vowel, ר as before'); w.eval('settings.byVowel="off"');
  w.eval('openCuePick("פ")'); ok(!w.document.getElementById('cpBody').textContent.includes('ציור לפי התנועה'),'no line in the picker when it is off'); w.eval('settings.byVowel="on"; paintCuePick()'); ok(w.document.getElementById('cpBody').textContent.includes('ציור לפי התנועה'),'a line in the picker when it is on');
  ok(errs.length===0,'no script errors '+errs.slice(0,3).join(' | ')); process.exit();
})();
