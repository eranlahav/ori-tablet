// node tools/test-school.js : checks the school-text syllabifier against every hand-split word of the saga (beta/index.html)
const fs=require("fs"), path=require("path");
const SP=require(path.join(__dirname,"../beta/school.js"));
const html=fs.readFileSync(path.join(__dirname,"../beta/index.html"),"utf8");
const a=html.indexOf("const PAGES_ISLAND"), b=html.indexOf("function applyNameMode");
const STORIES=new Function(html.slice(a,b)+";return STORIES;")();
const seen=new Map(); let ok=0, bad=0;
STORIES.forEach(st=>st.pages.forEach(p=>[p,p.me,p.named].filter(Boolean).forEach(v=>v.words.forEach(([w,u])=>{
  const core=w.replace(/[.!,?:]/g,""); if(seen.has(core)) return; seen.set(core,1);
  const got=SP.syllabify(SP.normalize(core));
  if(got.join("|")===u.map(x=>x.normalize("NFC")).join("|")) ok++; else { bad++; console.log(`${st.id}: ${core}  hand=${u.join("|")}  auto=${got.join("|")}`); }
}))));
console.log(`${ok} match, ${bad} differ`);

// words pasted with a soft line break or a zero-width space between them must stay separate words (2026-12-19)
let sepBad=0;
["\u000b","\f","\u0085","\u2028","\u200b","\u00a0","\t"].forEach(sep=>{
  const r=SP.parse("הַיֶּלֶד שָׁר"+sep+"בְּשִׁירִים"+sep+"נִכְתָּב יָפֶה.");
  const got=r.pages.map(p=>p.words.map(w=>w[0]).join("|")).join("/");
  if(got!=="הַיֶּלֶד|שָׁר|בְּשִׁירִים|נִכְתָּב|יָפֶה.".normalize("NFC")){ sepBad++; console.log(`separator ${JSON.stringify(sep)}: ${got}`); }
});
console.log(sepBad ? `${sepBad} separators glue words` : "all separators keep words apart");
if(sepBad) process.exit(1);
