// "Where the reading log is" on the backup page (no real browser): node tools/test-backup-where.js   (needs: npm i jsdom fake-indexeddb)
const { JSDOM } = require("jsdom"), { IDBFactory } = require("fake-indexeddb"), fs = require("fs"), html = fs.readFileSync("backup/index.html", "utf8");
const sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const ses = (id, n) => ({ id, started: 1, events: Array.from({ length: n }, (_, i) => ({ type: "mark", iso: "2026-12-01", i })), stats: {} });
const fill = (idb, name, box, opt, rows) => new Promise(r => { const q = idb.open(name, 1); q.onupgradeneeded = () => q.result.createObjectStore(box, opt); q.onsuccess = () => { const t = q.result.transaction(box, "readwrite"); rows.forEach(v => t.objectStore(box).add(v)); t.oncomplete = () => { q.result.close(); r(); }; }; });
async function page(data, idb = new IDBFactory(), site = { "../index.html": "", "../beta/index.html": "" }, ready = 300) {
  const writes = [], d = new JSDOM(html, { url: "https://x.test/backup/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) { w.indexedDB = idb; w.Blob = Blob; for (const k in data) w.localStorage.setItem(k, data[k]);
    for (const n of ["setItem", "removeItem", "clear"]) { const f = w.Storage.prototype[n]; w.Storage.prototype[n] = function (...a) { if (!w.letMe) writes.push(n); return f.apply(this, a); }; } w.fetch = async u => { if (site === "offline") throw new w.TypeError("Failed to fetch"); return { ok: true, text: async () => site[u] }; }; } });
  await sleep(ready); const w = d.window, get = label => { const t = [...w.document.querySelectorAll("#where dt")].find(e => e.textContent === label); return t && t.nextElementSibling.textContent; };
  return { w, get, writes, idb };
}
const FIX = 'x indexedDB.open("ori-log",1) x', A = "קטעי קריאה במקום הישן", B = "קטעי קריאה במקום המרווח", SAME = "זהים בשני המקומות", DIFF = "נמצאים בשניהם אבל שונים", ODD = "קטעים עם שם לא תקין", REC = "הקלטה שנקטעה ומחכה", PARTS = "חלקי הקלטה שנשארו", STABLE = "התיקון נמצא בגרסה הרגילה", BETA = "התיקון נמצא בגרסת הניסיון", OPENS = "הגרסה שנפתחת";
(async () => {
  let log = { a: ses("a", 3), b: ses("b", 4), c: ses("c", 5), odd: ses("z", 1) }, idb = new IDBFactory();
  let X = await page({ "ori.tab.sessions": JSON.stringify(log) }, idb, { "../index.html": "old", "../beta/index.html": FIX });
  ok(X.get(A) === "4" && X.get(B) === "המקום עוד לא נוצר" && X.get(SAME) === "0", "never copied"); ok(X.get(ODD) === "1", "a session whose name doesn't fit is counted"); ok(X.get(STABLE) === "לא" && X.get(BETA) === "כן" && X.get(OPENS) === "רגילה", "an old copy of the regular version shows"); ok(!(await idb.databases()).length, "no database is created");
  idb = new IDBFactory(); await fill(idb, "ori-log", "s", { keyPath: "id" }, [ses("a", 3), ses("b", 2), ses("old", 9)]); await fill(idb, "ori-rec", "chunks", { autoIncrement: true }, [new Blob(["1"]), new Blob(["2"])]);
  X = await page({ "ori.tab.sessions": JSON.stringify(log), "ori.tab.recMeta": '{"id":"rec-1"}', "ori.channel": "beta" }, idb, { "../index.html": FIX, "../beta/index.html": FIX });
  ok(X.get(B) === "3" && X.get(SAME) === "1" && X.get(DIFF) === "1", "copied in part, and one differs"); ok(X.get(REC) === "כן" && X.get(PARTS) === "2" && X.get(OPENS) === "ניסיון" && X.get(STABLE) === "כן", "a recording that was cut, and the version that opens");
  X.w.letMe = true; X.w.localStorage.removeItem("ori.tab.sessions"); X.w.letMe = false; X.w.document.dispatchEvent(new X.w.Event("visibilitychange")); await sleep(300); ok(X.get(A) === "0" && /תפוס בערך 0 אחוז/.test(X.w.document.getElementById("room").textContent), "back on the page: it counts again"); ok(!X.writes.length, "the page never writes");
  X = await page({ "ori.tab.sessions": "{broken", "ori.tab.recMeta": "null" }, new IDBFactory(), "offline"); ok(X.get(A) === "SyntaxError" && X.get(REC) === "לא" && X.get(STABLE) === "TypeError", "a broken log and no net are shown, not hidden");
  X = await page({ "ori.tab.sessions": JSON.stringify(log) }, { databases: async () => [{ name: "ori-log" }], open: () => { const q = {}; setTimeout(() => q.onsuccess && 0, 0); return q; } }, { "../index.html": FIX, "../beta/index.html": FIX }, 10700); ok(X.get(B) === "no answer" && X.get(A) === "4", "a place that never answers says so");
  const big = {}; for (let i = 0; i < 119; i++) big["s" + i] = ses("s" + i, 400); X = await page({ "ori.tab.sessions": JSON.stringify(big) }); ok(X.get(A) === "119", "a log of Ori's size: " + JSON.stringify(big).length + " characters"); process.exit();
})();
