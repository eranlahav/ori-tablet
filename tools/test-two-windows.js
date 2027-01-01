// Two windows of the reading app on one tablet (no real browser): node tools/test-two-windows.js   (needs: npm i jsdom fake-indexeddb)
// An old window that was left open must not write its old progress over what was read since in a newer one. ONLY=beta or stable: one version.
const { JSDOM, VirtualConsole } = require("jsdom"), { IDBFactory } = require("fake-indexeddb"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "..") + "/";
const sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const tablet = data => ({ ls: new Map(Object.entries(data)), idb: new IDBFactory(), full: false });
const get = (T, k) => JSON.parse(T.ls.get(k) || "null");
async function open(T, which) {
  const dir = which === "beta" ? "beta/" : "", vc = new VirtualConsole(), X = { errs: [] }; vc.on("jsdomError", e => { if (!/Not implemented|navigation/i.test(e.message)) X.errs.push(e.message); });
  const html = fs.readFileSync(R + dir + "index.html", "utf8").replace('<script src="school.js"></script>', () => "<script>" + fs.readFileSync(R + dir + "school.js", "utf8") + "</script>");
  const dom = new JSDOM(html, { url: "https://x.test/ori-tablet/" + dir, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    T.ls.set("ori.channel", which === "beta" ? "beta" : "stable"); const P = w.Storage.prototype;
    P.getItem = k => T.ls.has(k) ? T.ls.get(k) : null; P.removeItem = k => { T.ls.delete(k); }; P.setItem = (k, v) => { if (T.full) throw new w.DOMException("full", "QuotaExceededError"); T.ls.set(k, String(v)); };
    w.indexedDB = T.idb; w.structuredClone = structuredClone; w.matchMedia = () => ({ matches: false, addEventListener() { }, addListener() { } }); w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.scrollTo = () => { }; w.fetch = async () => { throw new Error("no net"); };
  } });
  X.w = dom.window; X.ev = c => dom.window.eval(c); await sleep(250); return X;
}
// what the app itself does for a word and for a finished page
const WORD = w => `PROG.stars++; PROG.words++; PROG.seen[${JSON.stringify(w)}]=1; saveProg();`, PAGE = (b, n) => `PROG.books[${JSON.stringify(b)}].done[${n}]=true; saveProg();`, LETTER = l => `reads[${JSON.stringify(l)}]=(reads[${JSON.stringify(l)}]||0)+1;`;
const BEFORE = () => ({ "ori.t3.progress": JSON.stringify({ stars: 3553, words: 900, books: { island: { done: { 1: true, 2: true } } }, seen: { "שלום": 1 } }), "ori.t3.letterReads": '{"א":5}', "ori.games.wordpick": '{"rounds":{"2":1},"words":{"a":{"ok":1,"miss":0}}}', "ori.games.pairs": '{"rounds":{},"words":{}}' });
(async () => { for (const v of (process.env.ONLY || "beta,stable").split(",")) { console.log("== " + v);
  { const T = tablet(BEFORE()), old = await open(T, v), now = await open(T, v);
    now.ev(WORD("חדש") + PAGE("island", 3) + PAGE("island", 4)); now.ev(LETTER("ב") + LETTER("ב") + "saveReads()"); now.ev('GW.rounds[3]=1; GW.words.a.ok++; saveGW(); PAIRS_SAVE.rounds["a:4"]=1; pairsSave()');
    old.ev(WORD("ישן")); old.ev(LETTER("א") + "saveReads()"); old.ev('GW.words.a.miss++; saveGW(); PAIRS_SAVE.rounds["b:4"]=1; pairsSave()');
    let p = get(T, "ori.t3.progress"); ok(p.books.island.done[3] && p.books.island.done[4], "the old window saves one star: the pages that were finished in the new one stay"); ok(p.stars === 3555 && p.words === 902, `both windows count: ${p.stars} stars, ${p.words} words (3555, 902)`); ok(p.seen["חדש"] && p.seen["ישן"] && p.seen["שלום"], "the words of both are there");
    const r = get(T, "ori.t3.letterReads"); ok(r["א"] === 6 && r["ב"] === 2, "letters: " + JSON.stringify(r)); const g = get(T, "ori.games.wordpick"), q = get(T, "ori.games.pairs"); ok(g.rounds[2] === 1 && g.rounds[3] === 1 && g.words.a.ok === 2 && g.words.a.miss === 1, "the first word game: " + JSON.stringify(g)); ok(q.rounds["a:4"] === 1 && q.rounds["b:4"] === 1, "the second word game");
    now.ev(PAGE("island", 5)); old.ev(WORD("עוד")); now.ev(WORD("ועוד")); p = get(T, "ori.t3.progress"); ok([1, 2, 3, 4, 5].every(n => p.books.island.done[n]) && p.stars === 3557 && p.words === 904, "and again, in turns: nothing is lost and nothing is counted twice: " + p.stars); ok(old.ev("PROG.stars") === 3556 && old.ev("PROG.books.island.done[5]"), "the old window knows now what the new one did");
    ok(p.ver > 0, "every write carries a number: " + p.ver); ok(!old.errs.length && !now.errs.length, "no errors " + [...old.errs, ...now.errs].slice(0, 2)); old.w.close(); now.w.close(); }
  { const T = tablet(BEFORE()), one = await open(T, v); one.ev(WORD("א1") + WORD("ב1") + PAGE("island", 3)); const p = get(T, "ori.t3.progress"); ok(p.stars === 3555 && p.words === 902 && p.books.island.done[3], "one window alone: as always"); one.w.close();
    const again = await open(T, v); ok(again.ev("PROG.stars") === 3555, "and after a restart"); again.w.close(); }
  { // a save that doesn't fit is tried again later: then too it must not go over what is newer
    const T = tablet(BEFORE()), old = await open(T, v), now = await open(T, v); T.full = true; old.ev(WORD("ישן")); await sleep(60); T.full = false; now.ev(PAGE("island", 3)); old.ev("retrySaves()"); const p = get(T, "ori.t3.progress"); ok(p.books.island.done[3] && p.stars === 3554 && p.seen["ישן"], "a save that failed and came back later joins too: " + p.stars); old.w.close(); now.w.close(); }
  { // brought back from a file while a window was open
    const T = tablet(BEFORE()), old = await open(T, v); const f = get(T, "ori.t3.progress"); f.stars = 4000; f.books.island.done[7] = true; T.ls.set("ori.t3.progress", JSON.stringify(f)); old.ev(WORD("ישן")); const p = get(T, "ori.t3.progress"); ok(p.stars === 4001 && p.books.island.done[7], "a file that was brought back meanwhile stays: " + p.stars); old.w.close(); }
  { // reset and delete by a parent still work
    const T = tablet(BEFORE()), X = await open(T, v); X.w.document.getElementById("resetFade").click(); ok(!Object.keys(get(T, "ori.t3.letterReads")).filter(k => k !== "ver").length, "a parent's reset of the letters empties them"); X.ev('PROG.books["school-x"]={done:{1:true}}; saveProg(); delete PROG.books["school-x"]; saveProg()'); ok(!get(T, "ori.t3.progress").books["school-x"], "a text that was deleted stays deleted"); ok(X.ev("Object.values(reads).filter(n=>n>=3).length") === 0, "the number of letters he knows counts letters only"); X.w.close(); }
} process.exit(process.exitCode || 0); })().catch(e => { console.error(e); process.exit(1); });
