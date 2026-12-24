// Saga episodes 25-27 (2026-12-25): the journey with Guy. The dolphin sea, the copper hall of the breeze, the jungle party.
// This file is the picture script of the stories: for every page, the place, who is there and what changes on the reveal word.
// How each thing looks is in saga7-parts.js.
// Usage: node art/saga7.js [s25|s26|s27] [page]  -> writes art/s25/p{n}-{base|reveal}-{wide|tall}.svg
const { renderAll } = require('./stories.js');
const { iconBubble, hmSaga } = require('./saga.js');
const { openSea, reef, beach, hall, jungle, hmJungle, notes, sparkle, both } = require('./saga7-parts.js');
const UP = { arms: 'up' }, JOY = { arms: 'up', happy: true }, HAPPY = { happy: true };
const at = (pos) => (o) => Object.assign({}, pos, o);

/* ---------- episode 25: the sea ---------- */
const BOAT = [5.4, 7.0], DOLB = { x: 11.4, y: 12.2, z: 0.35, scale: 0.62, water: 1 }, LEAP = { x: 7.0, y: 13.0, z: 1.6, arc: 2.4, scale: 0.72 };
const sea = (o) => openSea(Object.assign({ boat: BOAT }, o));
const OS = { x: 8.8, y: 6.4, z: 2.4, who: 'ori' }, GS = { x: 7.8, y: 14.0, z: 2.0, who: 'guy' }, DS = { x: 7.4, y: 10.0, z: 2.8, scale: 0.6 }, DWIN = Object.assign({}, DS, { x: 12.0 });
const FISH = [[14.5, 5.0, 4.2, '#F2843A'], [15.6, 6.4, 3.6, '#F2C94C'], [5.2, 15.4, 3.2, '#F0609A']];
const water = (o) => reef(Object.assign({ fish: FISH }, o));
const fast = (p) => Object.assign({ fast: true }, p);
const OB = at({ x: 7.0, y: 6.2 }), GB = at({ x: 6.2, y: 12.6 }), DB = { x: 12.6, y: 13.0, z: 0.05, scale: 0.52, water: 0.7 };
const S25 = {
  1: { base: sea({ boat: null }), reveal: sea({ ori: UP, guy: JOY }) },
  2: { base: sea({ ori: {}, guy: {} }), reveal: sea({ ori: UP, guy: HAPPY, dolphin: LEAP, splash: [[6.6, 14.2, 1, 1.6], [13.6, 14.2, 1, 1.6]] }) },
  3: { base: sea({ ori: {}, guy: {}, dolphin: DOLB }), reveal: sea({ ori: {}, guy: { item: 'fish', happy: true }, dolphin: DOLB, top: iconBubble([DOLB.x + 4.6, DOLB.y, 2.0], 'heart') }) },
  4: { base: sea({ ori: {}, guy: {}, dolphin: DOLB }), reveal: water({ swim: [OS, GS], dolphin: DS }) },
  5: { base: water({ swim: [OS, GS], dolphin: DS }), reveal: water({ swim: [OS, GS], dolphin: fast(DWIN) }) },
  6: { base: water({ swim: [fast(OS), fast(GS)], dolphin: fast(DS) }), reveal: water({ swim: [fast(OS), fast(GS)], dolphin: fast(DWIN), top: both(sparkle(DWIN.x + 3, DWIN.y + 1, DWIN.z + 1), iconBubble([DWIN.x + 2.4, DWIN.y, 4.6], 'dolphin')) }) },
  7: { base: water({ swim: [OS, GS], dolphin: DWIN }), reveal: beach({ ori: OB({}), guy: GB({}), dolphin: DB, splash: [[12.0, 14.2, 0.8]], top: sparkle(10.3, 10.2, 1.2) }) },
  8: { base: beach({ ori: OB({ hold: 'dpick' }), guy: GB({ hold: 'pick' }), dolphin: DB }), reveal: beach({ ori: OB({ hold: 'dpick' }), guy: GB({ hold: 'pick' }), dolphin: DB, pit: true, chest: 'closed', puff: [[8.0, 11.8, 1.5], [11.9, 8.4, 1.5]] }) },
  9: { base: beach({ ori: OB({}), guy: GB({}), dolphin: DB, pit: true, chest: 'closed' }), reveal: beach({ ori: OB(UP), guy: GB(JOY), dolphin: DB, pit: true, chest: 'open', heart: true, top: sparkle(10.35, 10.25, 3.6, '#BFF4FF') }) },
  10: { base: beach({ ori: OB({}), guy: GB({}), dolphin: DB, pit: true, chest: 'open' }),
        reveal: beach({ sky: 'sunset', ori: OB({ item: 'heart' }), guy: GB(JOY), dolphin: { x: 12.2, y: 13.0, z: 1.7, arc: 2.2, scale: 0.55 }, splash: [[12.2, 14.0, 0.8, 1.3], [16.4, 14.0, 0.8, 1.2]], pit: true, chest: 'open', top: sparkle(7.6, 8.6, 7.8, '#BFF4FF') }) },
};

/* ---------- episode 26: the breeze ---------- */
const OD = at({ x: 11.0, y: 6.6 }), GD = at({ x: 6.6, y: 14.2 }), OH = at({ x: 8.6, y: 7.8 }), GH = at({ x: 8.0, y: 13.6 }), BR = { x: 13.4, y: 7.2 }, SH = { shield: true }, OF = at({ x: 10.2, y: 6.6, hold: 'sword', shield: true });
const S26 = {
  1: { base: hall({ plain: true, ori: OD({}), guy: GD({}) }), reveal: hall({ plain: true, door: 'closed', ori: OD(UP), guy: GD(JOY), top: sparkle(4.4, 8.2, 4.2) }) },
  2: { base: hall({ plain: true, door: 'open', ori: OD({}), guy: GD({}), glow2: [4.4, 8.2, 3.6, 4.2, '#FFD9A0'] }), reveal: hall({ ori: OH(UP), guy: GH(HAPPY) }) },
  3: { base: hall({ ori: OH({}), guy: GH({}) }), reveal: hall({ ori: OH({}), guy: GH({}), breeze: BR }) },
  4: { base: hall({ ori: OH({}), guy: GH({}), breeze: BR }), reveal: hall({ ori: OH({}), guy: GH({}), breeze: Object.assign({ mouth: 'open' }, BR), gust: [10.0, 11.0, 2.8] }) },
  5: { base: hall({ ori: OH({}), guy: GH({}), breeze: Object.assign({ mouth: 'open' }, BR), gust: [10.4, 11.4, 1.0] }), reveal: hall({ ori: OH({ arms: 'up', z: 3.4, air: true }), guy: GH({ arms: 'up', happy: true, z: 3.2, air: true }), breeze: BR }) },
  6: { base: hall({ ori: OH({}), guy: GH(HAPPY), breeze: BR }), reveal: hall({ ori: OH({ arms: 'up', z: 2.4, air: true }), guy: GH({ arms: 'up', happy: true, z: 4.8, air: true }), breeze: BR }) },
  7: { base: hall({ ori: OH({}), guy: GH({ item: 'bow' }), breeze: BR, arrow: [10.6, 12.2, 3.6, 1] }), reveal: hall({ ori: OH(SH), guy: GH({ item: 'bow' }), breeze: Object.assign({ mouth: 'open' }, BR), arrow: [10.8, 12.4, 3.6, -1], puff: [[14.8, 11.2, 3.4]] }) },
  8: { base: hall({ ori: OF({}), guy: GH({}), breeze: BR, puff: [[13.0, 9.6, 5.0]] }), reveal: hall({ ori: OF({}), guy: GH(JOY), rodAt: [14.6, 9.0, 1.6], puff: [[13.6, 7.4, 1.2], [15.6, 10.6, 1.2]], top: sparkle(14.8, 9.2, 2.8, '#C4DCFF') }) },
  9: { base: hall({ ori: OH({}), guy: GH({ item: 'key' }), vault: 'closed' }), reveal: hall({ ori: OH(UP), guy: GH(JOY), vault: 'open', core: [13.7, 13.1, 3.7], top: sparkle(14.3, 13.7, 4.2) }) },
  10: { base: hall({ ori: OH({}), guy: GH({}), core: [12.0, 11.2, 1], rodAt: [14.4, 10.8, 1] }), reveal: hall({ ori: OH({ item: 'mace' }), guy: GH(JOY), top: sparkle(9.0, 10.1, 9.0) }) },
};

/* ---------- episode 27: the jungle ---------- */
const OJ = at({ x: 10.6, y: 9.4 }), GJ = at({ x: 9.0, y: 14.6 }), DJ = (o) => Object.assign({ x: 13.4, y: 14.8 }, o), PJ = { x: 14.4, y: 10.6, scale: 0.5 };
// the fight: the skeleton stands on the left and shoots across, past the friends at the back, and hits the creeper
const OK = at({ x: 10.6, y: 8.6, hold: 'sword', shield: true }), GK = at({ x: 7.8, y: 10.6 }), CJ = { x: 15.0, y: 11.6 }, SK = { x: 8.4, y: 15.0 }, FLY = [10.6, 13.2, 4.4, 1], HIT = [12.4, 12.9, 6.2, 1];
const NIGHT = { sky: 'night', fireflies: true };
const n = (o) => jungle(Object.assign({}, NIGHT, o));
const PART = { x: 14.8, y: 9.8, scale: 0.5 }, LAMP = [14.6, 13.4, 2, 3.4, '#FFD27A'];
const TUNE = notes([[13.6, 11.4, 5.8, '#5BE0A0', 1.1], [16.6, 13.0, 5.4, '#FFD27A', 1], [13.0, 14.4, 5.0, '#F07AAE', 1.1], [16.4, 15.0, 4.6, '#6FD6F2', 0.9]]);
const S27 = {
  1: { base: sea({ ori: {}, guy: {} }), reveal: jungle({ ori: OJ(UP), guy: GJ(JOY), dog: DJ() }) },
  2: { base: jungle({ ori: OJ({}), guy: GJ({}), dog: DJ() }), reveal: jungle({ ori: OJ({}), guy: GJ(HAPPY), dog: DJ(), parrot: PJ, top: sparkle(15, 11.4, 4.0) }) },
  3: { base: jungle({ ori: OJ({}), guy: GJ({}), dog: DJ(), parrot: PJ }), reveal: jungle({ ori: OJ({ item: 'seeds' }), guy: GJ({}), dog: DJ(), parrot: PJ, top: iconBubble([PJ.x, PJ.y, 5.2], 'heart') }) },
  4: { base: jungle({ ori: OJ({}), guy: GJ({}), dog: DJ(), parrot: PJ }), reveal: jungle({ ori: OJ({ parrot: true }), guy: GJ(JOY), dog: DJ({ wag: true, happy: true }) }) },
  5: { base: n({ ori: at({ x: 10.6, y: 8.6 })({ parrot: true }), guy: GK({}) }), reveal: n({ ori: OK({}), guy: GK({}), creeper: CJ }) },
  6: { base: n({ ori: OK({}), guy: GK({}), creeper: CJ, skeleton: SK }), reveal: n({ ori: OK({}), guy: GK({}), creeper: CJ, skeleton: SK, arrow: FLY }) },
  7: { base: n({ ori: OK({}), guy: GK({}), creeper: CJ, skeleton: SK, arrow: FLY }), reveal: n({ ori: OK({}), guy: GK(JOY), creeper: Object.assign({ flash: true }, CJ), skeleton: SK, arrow: HIT, puff: [[14.6, 13.6, 4.2], [16.6, 12.4, 5.0]] }) },
  8: { base: n({ ori: OJ({}), guy: GJ({}), puff: [[14.4, 11.6, 0.4], [15.2, 12.4, 1.0], [13.8, 12.6, 0.8]] }), reveal: n({ ori: OJ(UP), guy: GJ(JOY), disc: [13.6, 11.6], top: sparkle(14.7, 12.7, 3.0, '#BFF7DA') }) },
  9: { base: n({ ori: OJ({}), guy: GJ({ item: 'disc' }), jukebox: 'off', parrot: PART }), reveal: n({ ori: OJ({}), guy: GJ(HAPPY), jukebox: 'on', parrot: Object.assign({ dance: true }, PART), top: TUNE, glow: LAMP }) },
  10: { base: n({ ori: OJ({}), guy: GJ({}), jukebox: 'on', parrot: PART, top: TUNE, glow: LAMP, shelf: true }),
        reveal: n({ ori: OJ({ z: 4.5, hop: true, arms: 'both' }), guy: GJ({ z: 4.1, hop: true, arms: 'up', happy: true }), dog: { x: 10.8, y: 16.6, wag: true, happy: true }, jukebox: 'on', shelf: true, parrot: Object.assign({ dance: true }, PART), top: TUNE, glow: LAMP }) },
};

const SAGA7 = { s25: { pages: S25, hm: hmSaga }, s26: { pages: S26, hm: hmSaga }, s27: { pages: S27, hm: hmJungle } };
module.exports = { SAGA7 };
if (require.main === module) { renderAll(SAGA7, process.argv.slice(2), __dirname); console.log('done'); }
