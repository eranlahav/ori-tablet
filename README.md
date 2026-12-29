# ori-tablet

Tablet reading page (one sentence per page, letter+nikud units, parent marks ✓/✗).
Recording (front camera + audio) is started only by the parent and stays on the device (downloaded file); nothing is uploaded.

## Stable and beta

- **Stable**: the app at the root, https://eranlahav.github.io/ori-tablet/
- **Beta**: a full copy of the app in `beta/`, https://eranlahav.github.io/ori-tablet/beta/
- New work goes into `beta/` first. Stable changes only when beta is promoted.
- The parent settings panel (both versions) has a "גרסת האפליקציה" switch. The choice is saved in
  `localStorage["ori.channel"]` and the home-screen app opens in the chosen version.
  Escape hatch: open the address with `?stable` (or `?beta`).
- Both versions share the same saved data (localStorage `ori.t3.*`, `ori.tab.*`, IndexedDB), so beta
  must keep the data format readable by stable: only add keys or fields, never rename or reshape them.
- The reading log: the story being read is written to localStorage `ori.tab.sessions` at every tap. Older sessions move to
  IndexedDB `ori-log` (more room), and leave the old place only after a copy was read back and compared, and only once
  stable can read the new place too. Whoever needs the whole log calls `allSessions()`. Test: `node tools/test-log.js`.
- **Promote beta to stable**: `tools/promote-beta.sh`, then commit and open a PR. The page works out
  which version it is from its folder, so the copy needs no edits.

## Writing app (separate)

- The handwriting app lives in its own repo, https://github.com/eranlahav/ori-cave (https://eranlahav.github.io/ori-cave/).
  It was moved out of `write/` because a home-screen install there replaced the reading app's icon
  (its scope sat inside this app's `/ori-tablet/` scope). `write/` is now only a redirect.

## Opened from the page of all the games

- That page opens the app in a tab of its own, with `?hub` in the address (`/ori-tablet/?hub`). Then (and only then) a house stands
  top right on every screen and closes the tab, which brings the page of the games back; the app's own houses turn into an arrow,
  one step back. Opened from the home-screen icon, nothing changes. Nothing is saved for it.
- The move from stable to beta drops `?hub`; beta finds it again in `document.referrer`.
- While a recording runs the house doesn't close the tab. If the browser refuses to close it, a line says to close it by hand.
- `own=room,games` in that address: the page of the games has its own room, or opens the word games itself, so the room or games button isn't shown here. `game=wordpick` or `game=pairs` opens that game straight. Without `?hub` nothing changes.
- Check: `node tools/test-hub.js beta` (needs jsdom).
