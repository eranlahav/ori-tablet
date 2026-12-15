// Story reader check (no real browser): node tools/test-reading.js beta   (needs jsdom: npm i jsdom)
// Reads every story from the first page to the end by tapping "right" on each step, in both reading modes,
// and checks that no two top-level functions or constants share a name (a second one silently replaces the first).
const { JSDOM, VirtualConsole } = require("jsdom"); const fs=require('fs'); const path=require('path');
const dir=process.argv[2]||'beta'; let html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const ok=(c,m)=>{ console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1; };
const top=[...html.matchAll(/^(?:async )?function ([A-Za-z0-9_$]+)|^(?:const|let|var) ([A-Za-z0-9_$]+)/gm)].map(m=>m[1]||m[2]);
const dup=[...new Set(top.filter((n,i)=>top.indexOf(n)!==i))]; ok(dup.length===0,'no duplicate top-level names '+dup.join(','));
html=html.replace('<script src="school.js"></script>', ()=>'<script>'+fs.readFileSync(path.join(dir,'school.js'),'utf8')+'</script>');
const vc=new VirtualConsole(); const errs=[]; vc.on('jsdomError',e=>{ if(!/navigation|Not implemented/i.test(e.message)) errs.push(e.message); }); vc.on('error',e=>errs.push(String(e)));
const dom=new JSDOM(html,{url:'http://localhost/'+dir+'/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){ w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}}); w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); }});
const w=dom.window; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ await sleep(300);
  ok(errs.length===0,'no script errors '+errs.slice(0,3).join(' | '));
  const stories=w.eval('STORIES.map((s,i)=>s.school?null:i).filter(i=>i!==null)');
  for(const mode of ['units','word']){
    w.eval(`settings.mode=${JSON.stringify(mode)}; settings.quiet="off"`);
    for(const b of stories){ const id=w.eval(`STORIES[${b}].id`);
      for(let p=0;p<w.eval(`STORIES[${b}].pages.length`);p++){
        w.eval(`setBook(${b}); startPage=0; if(!S) begin(false); S.events=[]; gotoPage(${p})`); let err='', n=0;
        while(w.eval('S.phase')!=='pageEnd' && n<200){ w.eval('S.t0=0'); try{ w.eval('onOk()'); }catch(e){ err=e.message; break; } n++; }
        if(err || w.eval('S.phase')!=='pageEnd'){ ok(false,`${mode} ${id} page ${p+1}: ${err||'never reached page end'} at word ${w.eval('S.wi')+1}`); break; }
      }
    }
    ok(process.exitCode!==1,`every page of ${stories.length} stories reaches its end (${mode} mode)`);
  }
  process.exit();
})();
