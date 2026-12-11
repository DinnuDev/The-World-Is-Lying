# QA Checklist

Automated: headless Chromium via Playwright scripts (playthroughs of Ch1, Ch2 and Ch3; scripts live outside the game folder driving the real game API and UI). Manual device testing is still outstanding and is not claimed here.

| Area | Status | Notes |
|---|---|---|
| Boot, title, menus | ✅ | No console errors |
| New Game / slots / overwrite confirm | ✅ | |
| Continue / Load | 🟡 | Loads saved state; a save that finished the last chapter of an older build continues into the next chapter once it exists |
| Chapter progression Ch1 → Ch2 → Ch3 | ✅ | |
| Movement, collision, stairs | ✅ | Desktop keyboard path |
| Camera obstruction | ✅ | |
| Interaction prompts | ✅ | |
| Reality revisions (hallway, kitchen, arches, kitchen table) | ✅ | |
| Mirror-only door | ✅ | Visible in mirror, wall when viewed directly |
| Memory recovery | ✅ | phone_1, green_room, cinnamon, breakfast, phone_2 |
| Dialogue + choices | ✅ | |
| Puzzles (drawer dial, arches, kitchen table) | ✅ | Wrong answer gives feedback; correct answer anchors the table |
| Upstairs floor (ramps, raised rooms) | ✅ | Alder Row stairs to green room |
| Journal, inventory | 🟡 | Opened manually in dev; no automated check |
| Autosave / checkpoints | 🟡 | Writes verified; corrupted-save recovery code path not exercised |
| Settings persistence | 🟡 | |
| Touch controls | ⬜ | Needs a real device |
| Gamepad | ⬜ | Needs hardware |
| Landscape lock / rotated fallback | ⬜ | Needs a real phone |
| PWA install / offline | 🟡 | SW + manifest present; install/offline not yet verified in a browser |
| Safari / Firefox | ⬜ | |
| Performance | 🟡 | Adaptive resolution in place; not profiled on low-end phones |
| Endings | ⬜ | Not built |
