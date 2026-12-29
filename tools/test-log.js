// The reading log moves to a roomier place (no real browser): node tools/test-log.js   (needs: npm i jsdom fake-indexeddb)
// Beta and regular version share one tablet here: one localStorage of 5.2 million characters and one IndexedDB, as in Chrome.
const { JSDOM, VirtualConsole } = require("jsdom"), { IDBFactory } = require("fake-indexeddb"), fs = require("fs"), path = require("path"), assert = require("assert"), { execFileSync } = require("child_process");
const KEY = "ori.tab.sessions", QUOTA = 5200000, sleep = ms => new Promise(r => setTimeout(r, ms));
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const read = f => fs.readFileSync(f, "utf8"), school = "<script>" + read("beta/school.js") + "</script>";
const page = html => html.replace('<script src="school.js"></script>', () => school);
const NEW = read("beta/index.html"), OLD = execFileSync("git", ["show", process.env.OLD || "3337bec:index.html"], { maxBuffer: 1 << 26 }).toString(); // the regular version from before the move
assert(!OLD.includes("indexedDB.open(\"ori-log\""), "the old version must be from before the move (set OLD=<commit>:index.html)");
const kill = X => { X.dead = true; X.w.close(); };

/* a log like Ori's: 52% of the room */
function bigLog(chars = 0.52 * QUOTA) {
  const all = {}; let n = 0, size = 0;
  while (size < chars) { const at = Date.UTC(2026, 10, 10) + n * 9e6, id = new Date(at).toISOString().replace(/[:.]/g, "-");
    const events = Array.from({ length: 90 }, (_, i) => ({ type: i ? "unit_correct" : "session_start", book: "island", iso: new Date(at + i * 4000).toISOString(), t_session_s: i * 4, t_video_s: null, page: 1 + i % 9, word: "שלום", word_index: 1 + i % 5, step: "unit", unit: "לו", unit_index: 2, try: 1, mode: "units", quiet: true, color: "nikud", font: "alef" }));
    all[id] = { id, started: at, events, stats: { correct: 80, again: 9, models: 1 } }; size += JSON.stringify(all[id]).length + id.length + 4; n++; }
  return all;
}
const tablet = data => ({ ls: new Map(Object.entries(data)), idb: new IDBFactory(), quota: QUOTA, stable: OLD });
const used = T => [...T.ls].reduce((n, [k, v]) => n + k.length + v.length, 0);
async function open(T, which, o = {}) {
  const errs = [], files = [], vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented|navigation/i.test(e.message)) errs.push(e.message); });
  const X = { errs, files, dead: false }, beta = which === "beta", html = beta ? NEW : T.stable;
  const dom = new JSDOM(page(html), { url: "https://x.test/ori-tablet/" + (beta ? "beta/" : ""), runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    T.ls.set("ori.channel", beta ? "beta" : "stable");
    const P = w.Storage.prototype; P.getItem = k => T.ls.has(k) ? T.ls.get(k) : null; P.removeItem = k => { T.ls.delete(k); };
    P.setItem = (k, v) => { v = String(v); if (used(T) - (T.ls.has(k) ? k.length + T.ls.get(k).length : 0) + k.length + v.length > T.quota) throw new w.DOMException("full", "QuotaExceededError"); T.ls.set(k, v); };
    if (o.noIdb) delete w.indexedDB; else w.indexedDB = o.idb ? o.idb(T.idb, X) : T.idb;
    w.structuredClone = structuredClone; w.Blob = Blob; w.URL.createObjectURL = b => { files.push(b); return "blob:x"; }; w.URL.revokeObjectURL = () => { };
    w.matchMedia = () => ({ matches: false, addEventListener() { }, addListener() { } }); w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.scrollTo = () => { }; w.close0 = w.close;
    w.fetch = async u => { if (o.offline) throw new Error("no net"); return { ok: true, text: async () => String(u) === "../index.html" ? T.stable : "" }; };
  } });
  X.w = dom.window; X.$ = id => dom.window.document.getElementById(id); X.ev = c => dom.window.eval(c); await sleep(250); return X;
}
const archive = T => new Promise(async yes => { if (!(await T.idb.databases()).some(d => d.name === "ori-log")) return yes([]); const q = T.idb.open("ori-log"); q.onsuccess = () => { const g = q.result.transaction("s").objectStore("s").getAll(); g.onsuccess = () => { q.result.close(); yes(g.result); }; }; });
const local = T => JSON.parse(T.ls.get(KEY) || "{}");
const exported = async X => { X.files.length = 0; X.ev('downloadLog("json")'); for (let i = 0; i < 100 && !X.files.length; i++) await sleep(20); return JSON.parse(await X.files[0].text()).events; };
const eventsOf = all => Object.values(all).flatMap(s => s.events.map(e => ({ session: s.id, ...e })));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const readOne = async X => { X.ev("begin(false)"); await sleep(750); X.$("bOk").click(); };
const stars = T => JSON.parse(T.ls.get("ori.t3.progress")).stars;
const PROGRESS = { stars: 3553, words: 1, seen: {}, books: {} };

const cases = {
  async "a log of Ori's size, regular version still old"() {
    const log = bigLog(), raw = JSON.stringify(log), T = tablet({ [KEY]: raw, "ori.t3.progress": JSON.stringify(PROGRESS) }), all = eventsOf(log); console.log(`  ${Object.keys(log).length} sessions, ${raw.length} characters`);
    let X = await open(T, "beta"); await X.ev("moveLog()");
    ok(same(Object.fromEntries((await archive(T)).map(s => [s.id, s])), log), "every session is copied, identical"); ok(T.ls.get(KEY) === raw, "nothing is freed while the regular version can't read the new place");
    ok(same(await exported(X), all), "the export holds everything, once"); await readOne(X); ok(stars(T) >= 3553 && Object.keys(local(T)).length === Object.keys(log).length + 1, "a new story is saved in the old place, as always"); kill(X);
    X = await open(T, "regular"); const now = eventsOf(local(T)); ok(same(await exported(X), now) && now.length > all.length, "the old regular version still exports everything, the beta's story too"); await readOne(X); kill(X);
    X = await open(T, "beta"); ok(same((await exported(X)).length, eventsOf(local(T)).length), "back in the beta: the regular version's story is there"); ok(!X.errs.length, "no errors " + X.errs); kill(X);
  },
  async "the regular version is updated too"() {
    const log = bigLog(), raw = JSON.stringify(log), T = tablet({ [KEY]: raw, "ori.t3.progress": JSON.stringify(PROGRESS) }), all = eventsOf(log); T.stable = NEW;
    let X = await open(T, "beta", { offline: true }); await X.ev("moveLog()"); ok(T.ls.get(KEY) === raw, "no net, so the beta can't tell: nothing is freed"); kill(X);
    X = await open(T, "beta"); await readOne(X); const live = X.ev("S.id"); await X.ev("moveLog()");
    ok(same(Object.keys(local(T)), [live]), "everything is freed but the story being read"); ok(used(T) < 0.01 * QUOTA, `room used: ${(100 * used(T) / QUOTA).toFixed(1)}%`); ok(T.ls.get("ori.t3.progress").includes('"stars"') && stars(T) >= 3553, "progress stays where it was"); await readOne(X); kill(X);
    X = await open(T, "regular"); let ev = await exported(X); ok(same(ev.slice(0, all.length), all) && ev.length > all.length, "the updated regular version exports the old place and the new one together"); await X.ev("moveLog()"); ok(!T.ls.has(KEY), "at the next launch the last story moves too"); ok(same(await exported(X), ev), "and the export is the same"); kill(X);
    T.stable = OLD; X = await open(T, "regular"); await readOne(X); ok(stars(T) >= 3553 && Object.keys(local(T)).length === 1 && !X.errs.length, "an older version opened after the move: works and saves"); kill(X);
    X = await open(T, "beta"); const more = await exported(X); ok(same(more.slice(0, ev.length), ev) && more.length > ev.length, "nothing it wrote is lost, nothing that moved is lost"); kill(X);
  },
  async "cut in the middle"() {
    const log = bigLog(400000), raw = JSON.stringify(log), all = eventsOf(log);
    const cut = where => (idb, X) => ({ open: (...a) => { const q = idb.open(...a), r = { set onupgradeneeded(f) { q.onupgradeneeded = f; }, set onerror(f) { q.onerror = f; }, get result() { return q.result; }, get error() { return q.error; },
      set onsuccess(f) { q.onsuccess = () => { const d = q.result, tx = d.transaction.bind(d); let reads = 0; if (a[0] === "ori-log") d.transaction = (s, m, o) => { const t = tx(s, m, o); if (m === "readwrite") { const st = t.objectStore("s"), put = st.put.bind(st); let n = 0; t.objectStore = () => ({ put: v => { if (where === "copy" && ++n === 3) { t.abort(); return; } if (where === "wrong" && ++n === 2) v = { ...v, events: v.events.slice(1) }; if (where === "copy" && n > 3) return; put(v); } }); } else if (where === "check" && ++reads === 2) throw new Error("cut"); return t; }; f(); }; } }; return r; }, databases: () => idb.databases() });
    for (const [where, name] of [["copy", "cut while copying"], ["check", "cut before the comparison"], ["wrong", "one session is copied wrong"]]) {
      const T = tablet({ [KEY]: raw }); T.stable = NEW; let X = await open(T, "beta", { idb: cut(where) }); await X.ev("moveLog()"); const left = local(T);
      if (where === "wrong") ok(Object.keys(left).length === 1 && same(Object.values(left)[0], log[Object.keys(left)[0]]), name + ": that one is not freed"); else ok(T.ls.get(KEY) === raw, name + ": the old place is as it was"); kill(X);
      X = await open(T, "beta"); ok(same(await exported(X), all), "  the next launch still has everything"); await X.ev("moveLog()"); ok(!T.ls.has(KEY) && same(await exported(X), all), "  and finishes the move"); kill(X);
    }
    const T = tablet({ [KEY]: raw }); T.stable = NEW; let X = await open(T, "beta"); X.ev("window.keep=regularReadsLog; regularReadsLog=()=>new Promise(()=>{})"); X.ev("void moveLog()"); await sleep(600); ok((await archive(T)).length === Object.keys(log).length && T.ls.get(KEY) === raw, "closed after the comparison, before freeing: both places hold it"); kill(X);
    X = await open(T, "beta"); ok(same(await exported(X), all), "  each event is counted once"); kill(X);
    const B = tablet({ [KEY]: raw.slice(0, -5) }); B.stable = NEW; X = await open(B, "beta"); await X.ev("moveLog()"); ok(B.ls.get(KEY) === raw.slice(0, -5), "an unreadable log is left alone"); kill(X);
    const N = tablet({ [KEY]: raw }); N.stable = NEW; X = await open(N, "beta", { noIdb: true }); await X.ev("moveLog()"); await readOne(X); ok(Object.keys(local(N)).length === Object.keys(log).length + 1 && same((await exported(X)).length > 0, true), "no roomy place in this browser: works as before"); kill(X);
  },
  async "the room is full"() {
    const log = bigLog(QUOTA - 60000), n = Object.keys(log).length, T = tablet({ [KEY]: JSON.stringify(log), "ori.t3.progress": JSON.stringify(PROGRESS) }); let X = await open(T, "beta");
    await readOne(X); const before = stars(T); T.quota = used(T) + 40; X.ev('PROG.stars=9000; PROG.seen={"' + "א".repeat(200) + '":1}; window.said=[]; said.push(store.set("ori.t3.progress",PROG))');
    ok(X.ev("said[0]") === false && stars(T) !== 9000, "a save that doesn't fit is noticed"); for (let i = 0; i < 150 && stars(T) !== 9000; i++) await sleep(100);
    ok(stars(T) === 9000, `room is made from the copied log and the progress is saved (was ${before})`); await sleep(100); ok(X.$("saveNote").hidden, "nothing is shown, since it was solved"); X.ev("S=null"); ok(same(new Set((await exported(X)).map(e => e.session)).size, n + 1), "the log is whole, today's story too"); ok(!X.errs.length, "no errors " + X.errs); kill(X);
    const F = tablet({ "ori.t3.progress": JSON.stringify(PROGRESS), other: "x".repeat(3000) }); X = await open(F, "beta"); F.quota = used(F); X.ev('PROG.stars=9001; PROG.seen={"' + "א".repeat(200) + '":1}; saveProg()'); await sleep(400);
    ok(!X.$("saveNote").hidden && X.w.getComputedStyle(X.$("saveNote")).display !== "none", "nothing to free: a line on the screen says so"); ok(stars(F) === 3553, "  the last good save is untouched"); X.ev("PROG.stars=9002; saveProg()"); F.quota = QUOTA; await sleep(10600); ok(stars(F) === 9002 && X.$("saveNote").hidden, "  room again: the newest progress is saved and the line goes away"); kill(X);
  },
  async "recordings"() {
    const log = bigLog(300000), T = tablet({ [KEY]: JSON.stringify(log) }); T.stable = NEW; let X = await open(T, "beta"); await X.ev("moveLog()"); ok(!T.ls.has(KEY), "the log has moved"); kill(X);
    const s = Object.values(log)[3]; T.ls.set("ori.tab.recMeta", JSON.stringify({ id: "rec-2026-11-10T00-00-00-000Z", mime: "video/webm", started: s.started }));
    await new Promise(r => { const q = T.idb.open("ori-rec", 1); q.onupgradeneeded = () => q.result.createObjectStore("chunks", { autoIncrement: true }); q.onsuccess = () => { const t = q.result.transaction("chunks", "readwrite"); t.objectStore("chunks").add(new Blob(["video"])); t.oncomplete = () => { q.result.close(); r(); }; }; });
    X = await open(T, "beta"); await sleep(1200); ok(X.files.length === 2, "a recording that was cut is still recovered, with its log"); const got = X.files[1] ? JSON.parse(await X.files[1].text()).events : []; ok(got.some(e => e.session === s.id), "  its log comes from the new place"); X.files.length = 0;
    await readOne(X); X.ev('Object.assign(REC,{on:true,id:"rec-2026-12-29T00-00-00-000Z",started:now()-5000,mime:"video/webm",chunks:[new Blob(["v"])],stream:{getTracks:()=>[],getVideoTracks:()=>[]}})'); X.ev("log('parent_marker')"); const kept = T.ls.get(KEY); await X.ev("moveLog()"); ok(T.ls.get(KEY) === kept, "nothing moves while recording");
    X.ev("finishRec()"); await sleep(1000); ok(X.files.length === 2 && JSON.parse(await X.files[1].text()).events.some(e => e.type === "parent_marker"), "a recording that ends saves the video and its log"); ok(X.ev("REC.saved.length") === 1 && JSON.parse(T.ls.get("ori.tab.recMeta")) === null && !X.errs.length, "  and is closed properly " + X.errs); kill(X);
  }
};
(async () => { const only = process.argv[2]; for (const [name, run] of Object.entries(cases)) { if (only && !name.includes(only)) continue; console.log("\n" + name); try { await run(); } catch (e) { ok(false, name + " threw: " + (e && e.stack || e)); } } process.exit(); })();
