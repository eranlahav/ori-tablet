// The way back to the page of all the games (no real browser): node tools/test-hub.js beta   (needs jsdom: npm i jsdom)
const { JSDOM, VirtualConsole } = require("jsdom"); const fs = require("fs"), path = require("path"), dir = process.argv[2] || "beta";
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8"); html = html.replace('<script src="school.js"></script>', () => "<script>" + fs.readFileSync(path.join(dir, "school.js"), "utf8") + "</script>");
const sleep = ms => new Promise(r => setTimeout(r, ms)), ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const HOUSE = "M3 11l9-7 9 7", at = "https://example.test/ori-tablet/beta/";
async function open(url, o = {}) { const errs = [], vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented|navigation/i.test(e.message)) errs.push(e.message); }); let closed = 0;
  const dom = new JSDOM(html, { url, referrer: o.referrer, runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.localStorage.setItem("ori.channel", "beta"); w.matchMedia = () => ({ matches: false, addEventListener() { }, addListener() { } }); w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.scrollTo = () => { }; w.close = () => { closed++; }; w.fetch = () => Promise.reject(new Error("no net")); } });
  await sleep(350); const w = dom.window, d = w.document; return { w, d, $: id => d.getElementById(id), errs, get closed() { return closed; }, end: () => { w.close = () => { }; w.document.body.innerHTML = ""; } }; }
const seen = (X, e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = X.w.getComputedStyle(n); if (n.hidden || s.display === "none" || s.visibility === "hidden") return false; } return true; };
const houses = X => [...X.d.querySelectorAll("button")].filter(b => b.innerHTML.includes(HOUSE) && seen(X, b)).map(b => b.id);
(async () => {
  let X = await open(at); ok(!X.d.documentElement.classList.contains("hub") && !seen(X, X.$("hubHome")) && !seen(X, X.$("hubNote")), "opened alone: no new button"); ok(X.$("homeBtn").innerHTML.includes(HOUSE) && X.$("roomHome").textContent === "מסך הבית" && X.$("homeBtn").getAttribute("aria-label") === "מסך הבית", "opened alone: its own houses as before"); const keys0 = Object.keys(X.w.localStorage).sort().join();
  X = await open(at, { referrer: "https://example.test/ori-tablet/?hub" }); ok(seen(X, X.$("hubHome")) && X.w.location.search === "?hub", "sent on from the regular version: the button is there, and stays after a reload");
  X = await open(at, { referrer: "https://example.test/ori-cave/?hub" }); ok(!seen(X, X.$("hubHome")), "coming from another app: no button");
  X = await open(at + "?hub"); const { $, w } = X; ok(Object.keys(w.localStorage).sort().join() === keys0, "no new key is saved on the tablet: " + keys0);
  const at2 = async (name, go) => { go && await go(); await sleep(60); const h = houses(X), s = w.getComputedStyle($("hubHome")), n = X.closed; $("hubHome").click(); ok(h.join() === "hubHome" && s.position === "fixed" && s.top === "20px" && s.right === "24px" && X.closed === n + 1, name + (h.join() === "hubHome" ? "" : "  houses: " + h)); };
  await at2("first screen");
  await at2("Ori's room", () => $("roomBtn").click()); await at2("  and one step back", () => $("roomHome").click()); ok(!$("start").hidden, "  the arrow leads to the first screen");
  await at2("school", () => $("schoolBtn").click()); await at2("school, new text", () => $("schoolAdd").click()); $("sedCancel").click(); $("schoolHome").click();
  await at2("games", () => $("gamesBtn").click()); await at2("words: how many", () => X.d.querySelector('[data-game="wordpick"]').click()); await at2("words: play", () => X.d.querySelector('.gstep[data-n="2"]').click());
  await at2("words: end", async () => { for (let k = 0; k < 5; k++) { [...X.d.querySelectorAll(".gframe")].find(f => w.eval("ITEM")[f.dataset.id].name === $("gWord").textContent).click(); await sleep(1000); } }); ok(!$("gDone").hidden, "  that was the end");
  $("gBack2").click(); $("gBack1").click(); await at2("pairs: sets", () => X.d.querySelector('[data-game="pairs"]').click()); await at2("pairs: how many", () => X.d.querySelector("#g2SetList button").click()); await at2("pairs: play", () => X.d.querySelector("#g2Steps button").click()); ok(!$("g2Play").hidden, "  that was the game");
  await at2("pairs: end", () => { $("g2Done").hidden = false; }); $("g2Back3").click(); $("g2Back2").click(); $("g2Back1").click(); $("gHome1").click(); ok(!$("start").hidden, "  back to the first screen");
  await at2("reading", () => $("startNoRec").click()); ok(!$("app").hidden, "  that was the page"); await sleep(700); const stars = w.eval("PROG.stars"); $("bOk").click(); $("hubHome").click();
  ok(JSON.parse(w.localStorage.getItem("ori.t3.progress")).stars === stars + 1 && /unit_correct|"mark"/.test(w.localStorage.getItem("ori.tab.sessions")), "  the answer given just before is kept");
  await at2("reading, end of a page", () => w.eval("pageEnd()")); await at2("choosing cues", () => w.eval("openCuePick()")); $("cpBack").click();
  await at2("parents", () => w.eval("openP()")); ok(!$("veil").hidden, "  that was the panel"); w.eval("closeP()");
  await at2("end of a story", () => w.eval("typeof endStory==='function'?endStory():(()=>{$('app').hidden=true;$('end').hidden=false})()")); ok(!$("end").hidden, "  that was the end"); ok($("endHome").textContent === "חזרה", "  its own way out is an arrow");
  await sleep(750); ok($("hubNote").classList.contains("on"), "the browser refused to close: a line says what to do");
  w.eval("REC.on=true"); const n = X.closed; $("hubHome").click(); ok(X.closed === n && /ההקלטה/.test($("hubNote").textContent), "a recording is running: it isn't closed on it"); w.eval("REC.on=false");
  ok(!X.errs.length, "no errors " + X.errs.slice(0, 3).join(" | ")); setTimeout(() => process.exit(), 50);
})();
